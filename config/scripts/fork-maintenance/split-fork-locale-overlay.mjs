#!/usr/bin/env node
// Moves fork-only strings out of upstream-owned desktop catalogs into
// src/renderer/src/fork-overlay/i18n/, then restores each catalog to <base> byte for byte.
//
//   node config/scripts/fork-maintenance/split-fork-locale-overlay.mjs [--base <ref>]
//
// <base> defaults to HEAD. Run it after `pnpm sync:localization-*`, which writes the merged view
// back into en.json and friends, or after adding a fork string to an upstream catalog by hand.
// Overlay entries equal to upstream's are dropped, so strings upstream adopts leave the overlay.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { mergeForkCatalog } from '../../../src/shared/i18n/fork-catalog-overlay.ts'
import { forkOverlayPath } from './fork-locale-overlay-files.mjs'
import { formatCatalog } from './zh-tw-locale-conversion.mjs'

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..')
const I18N_DIR = 'src/renderer/src/i18n'
const RUNTIME_ENGLISH_CATALOG = `${I18N_DIR}/en-runtime-required.json`

function git(args, encoding = 'utf8') {
  return execFileSync('git', args, { cwd: repoRoot, encoding, maxBuffer: 1 << 28 })
}

function parseBase(args) {
  const index = args.indexOf('--base')
  if (index === -1) {
    return 'HEAD'
  }
  const base = args[index + 1]
  if (!base || base.startsWith('--')) {
    throw new Error('--base needs a git ref')
  }
  return base
}

function upstreamOwnedCatalogs(base) {
  const locales = git(['ls-tree', '--name-only', base, `${I18N_DIR}/locales/`])
    .split('\n')
    .filter((file) => file.endsWith('.json'))
  return [...locales, RUNTIME_ENGLISH_CATALOG]
}

function isNested(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Entries of `catalog` that upstream lacks or holds with another value. */
function forkOnlyEntries(catalog, upstream) {
  const entries = Object.entries(catalog).flatMap(([key, value]) => {
    const hasUpstream = Object.hasOwn(upstream, key)
    if (hasUpstream && isNested(value) && isNested(upstream[key])) {
      const nested = forkOnlyEntries(value, upstream[key])
      return Object.keys(nested).length > 0 ? [[key, nested]] : []
    }
    return hasUpstream && value === upstream[key] ? [] : [[key, value]]
  })
  return Object.fromEntries(entries)
}

function countStrings(catalog) {
  return Object.values(catalog).reduce(
    (count, value) => count + (isNested(value) ? countStrings(value) : 1),
    0
  )
}

function splitCatalog(base, file) {
  const catalogPath = path.join(repoRoot, file)
  const upstreamBytes = git(['show', `${base}:${file}`], 'buffer')
  const upstream = JSON.parse(upstreamBytes.toString('utf8'))
  const workingBytes = readFileSync(catalogPath)
  const overlayPath = forkOverlayPath(catalogPath)
  const overlayText = existsSync(overlayPath) ? readFileSync(overlayPath, 'utf8') : null
  const overlay = overlayText === null ? {} : JSON.parse(overlayText)
  const moved = forkOnlyEntries(JSON.parse(workingBytes.toString('utf8')), upstream)
  const next = forkOnlyEntries(mergeForkCatalog(overlay, moved), upstream)
  const nextText = formatCatalog(next)

  // Keep emptied overlays as {}: the runtime loaders import each one statically.
  if (overlayText === null ? countStrings(next) > 0 : overlayText !== nextText) {
    mkdirSync(path.dirname(overlayPath), { recursive: true })
    writeFileSync(overlayPath, nextText)
  }
  const restored = !workingBytes.equals(upstreamBytes)
  if (restored) {
    writeFileSync(catalogPath, upstreamBytes)
  }
  if (restored || countStrings(moved) > 0) {
    console.log(
      `${file}: moved ${countStrings(moved)} string(s); overlay holds ${countStrings(next)}; restored to ${base}.`
    )
  }
}

const base = parseBase(process.argv.slice(2))
for (const file of upstreamOwnedCatalogs(base)) {
  splitCatalog(base, file)
}
