#!/usr/bin/env node
// Generates the fork overlay for Traditional Chinese (Taiwan), fork-overlay/i18n/locales/zh-Hant.json.
//
//   node config/scripts/fork-maintenance/generate-zh-hant-overlay.mjs [--check]
//
// Upstream's hand-translated zh-Hant.json stays the source of truth. The overlay holds only the keys
// it lacks (fork strings, and upstream strings not translated yet), converted from the Simplified
// catalog (upstream zh.json plus the zh overlay) so they do not fall back to English.
// OpenCC's `cn → twp` converts characters and Taiwan phrasing (文件→檔案, 默认→預設, 服务器→伺服器);
// zh-tw-term-overrides.json then fixes the UI terms it leaves Mainland-style. sync-upstream.mjs
// runs this after every rebase, so strings upstream adds to zh.json but not zh-Hant.json reach
// Traditional Chinese users too. --check exits 1 when the overlay is stale instead of rewriting it.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { forkOverlayPath, readForkMergedCatalog } from './fork-locale-overlay-files.mjs'
import {
  applyTermOverrides,
  convertCatalog,
  formatCatalog,
  omitCatalogEntries
} from './zh-tw-locale-conversion.mjs'

const OPENCC_VERSION = '1.4.2'

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..')
const localesDir = path.join(repoRoot, 'src', 'renderer', 'src', 'i18n', 'locales')
const sourcePath = path.join(localesDir, 'zh.json')
const upstreamPath = path.join(localesDir, 'zh-Hant.json')
const targetPath = forkOverlayPath(upstreamPath)
const overridesPath = path.join(import.meta.dirname, 'zh-tw-term-overrides.json')
// Why a private cache instead of a dependency: adding it to package.json would change the lockfile,
// which conflicts with nearly every upstream release the fork is rebased onto.
const openccDir = path.join(repoRoot, 'node_modules', '.cache', 'fork-opencc-js', OPENCC_VERSION)

function loadOpenCC() {
  if (!existsSync(path.join(openccDir, 'node_modules', 'opencc-js', 'package.json'))) {
    mkdirSync(openccDir, { recursive: true })
    writeFileSync(path.join(openccDir, 'package.json'), '{ "private": true }\n')
    execFileSync(
      'npm',
      ['install', '--no-audit', '--no-fund', '--silent', `opencc-js@${OPENCC_VERSION}`],
      { cwd: openccDir, stdio: 'inherit' }
    )
  }
  return createRequire(path.join(openccDir, 'package.json'))('opencc-js')
}

const OpenCC = loadOpenCC()
const toTaiwan = OpenCC.Converter({ from: 'cn', to: 'twp' })
const overrides = JSON.parse(readFileSync(overridesPath, 'utf8'))
const source = await readForkMergedCatalog(sourcePath)
const upstream = JSON.parse(readFileSync(upstreamPath, 'utf8'))
const converted = convertCatalog(source, (text) => applyTermOverrides(toTaiwan(text), overrides))
const output = formatCatalog(omitCatalogEntries(converted, upstream))

const overlayName = path.relative(repoRoot, targetPath)
const current = existsSync(targetPath) ? readFileSync(targetPath, 'utf8') : null
if (process.argv.includes('--check')) {
  if (current !== output) {
    console.error(
      `${overlayName} is out of date with zh.json and zh-Hant.json; run node config/scripts/fork-maintenance/generate-zh-hant-overlay.mjs`
    )
    process.exit(1)
  }
  console.log(`${overlayName} is up to date.`)
} else if (current === output) {
  console.log(`${overlayName} is already up to date.`)
} else {
  mkdirSync(path.dirname(targetPath), { recursive: true })
  writeFileSync(targetPath, output)
  console.log(`Wrote ${overlayName}.`)
}
