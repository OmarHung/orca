// Where the fork overlay of a desktop i18n catalog lives, and the catalog as the app sees it.
// Upstream localization scripts read catalogs through readForkMergedCatalog/withForkOverlay so
// they check the same strings the app loads.
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { mergeForkCatalog } from '../../../src/shared/i18n/fork-catalog-overlay.ts'

// The overlay tree mirrors src/renderer/src/, so its catalogs keep the /i18n/locales/<id>.json
// shape that Vite, vitest's catalog plugin and the localization scripts already expect.
export const FORK_OVERLAY_DIR = 'fork-overlay'
const RENDERER_SRC = path.join('src', 'renderer', 'src')
const I18N_DIR_MARKER = `${path.sep}${path.join(RENDERER_SRC, 'i18n')}${path.sep}`

/** src/renderer/src/i18n/<file> → src/renderer/src/fork-overlay/i18n/<file>; null elsewhere. */
export function forkOverlayPath(catalogPath) {
  const resolved = path.resolve(catalogPath)
  const at = resolved.lastIndexOf(I18N_DIR_MARKER)
  if (at === -1) {
    return null
  }
  const rendererSrc = resolved.slice(0, at + 1 + RENDERER_SRC.length)
  return path.join(rendererSrc, FORK_OVERLAY_DIR, resolved.slice(at + 1 + RENDERER_SRC.length))
}

export async function withForkOverlay(catalogPath, catalog) {
  const overlayPath = forkOverlayPath(catalogPath)
  if (!overlayPath || !existsSync(overlayPath)) {
    return catalog
  }
  return mergeForkCatalog(catalog, JSON.parse(await fs.readFile(overlayPath, 'utf8')))
}

export async function readForkMergedCatalog(catalogPath) {
  return withForkOverlay(catalogPath, JSON.parse(await fs.readFile(catalogPath, 'utf8')))
}
