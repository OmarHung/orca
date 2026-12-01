import { existsSync } from 'node:fs'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { getAppEnvironment, hasAppEnvironment } from '../../shared/app-lifecycle/app-environment'
import {
  isBunCompiledExecutable,
  isBunVirtualPath
} from '../../shared/runtime/bun-compiled-executable'

/** Keep this reachable from plain-Node entries; the build guard rejects Electron imports here. */
export type WorkerEntryLayout = {
  isPackaged: boolean
  /** Undefined on a non-Electron host: `process.resourcesPath` is Electron-only. */
  resourcesPath: string | undefined
  moduleDir: string
}

export function resolveWorkerThreadEntryPath(
  layout: WorkerEntryLayout,
  entryFileName: string
): string {
  // Plain-Node orcad can be packaged without Electron resources; its workers live beside the module.
  if (layout.isPackaged && layout.resourcesPath) {
    return join(layout.resourcesPath, 'app.asar', 'out', 'main', entryFileName)
  }
  return join(layout.moduleDir, entryFileName)
}

/**
 * Resolve a built entry that a forked child process runs from disk (packaging asarUnpacks these).
 * @param layout - Packaged flag plus both candidate roots.
 * @param entryFileName - Built file name, e.g. `database-worker-entry.js`.
 * @returns Path passed to `fork()`.
 */
export function resolveForkedProcessEntryPath(
  layout: WorkerEntryLayout,
  entryFileName: string,
  pathExists: (path: string) => boolean = existsSync
): string {
  if (layout.isPackaged && layout.resourcesPath) {
    return join(layout.resourcesPath, 'app.asar.unpacked', 'out', 'main', entryFileName)
  }
  const adjacent = join(layout.moduleDir, entryFileName)
  // Rollup can factor the caller into out/main/chunks; entries stay in out/main.
  return pathExists(adjacent) ? adjacent : join(layout.moduleDir, '..', entryFileName)
}

// The build's `chunkFileNames` folder; worker entries sit one level up, beside the main entry.
const SHARED_CHUNK_DIR_NAME = 'chunks'

/** A caller bundled into a shared chunk sees `out/main/chunks` as its `__dirname`. */
export function resolveMainBundleDir(moduleDir: string): string {
  return basename(moduleDir) === SHARED_CHUNK_DIR_NAME ? dirname(moduleDir) : moduleDir
}

export function currentWorkerEntryLayout(moduleDir: string): WorkerEntryLayout {
  return {
    isPackaged: hasAppEnvironment() && getAppEnvironment().isPackaged(),
    resourcesPath:
      'resourcesPath' in process && typeof process.resourcesPath === 'string'
        ? process.resourcesPath
        : undefined,
    moduleDir: isBunCompiledExecutable()
      ? dirname(process.execPath)
      : resolveMainBundleDir(moduleDir)
  }
}

/**
 * Checkout root for dev-only helper lookups, or null. Never process.cwd(): a cloned repo could plant
 * native/... there. Only an unpackaged `<checkout>/out/main` bundle qualifies, so orcad installs and
 * app-less children of a packaged app (isPackaged is false without an AppEnvironment) get none.
 */
export function resolveDevCheckoutRoot(layout: WorkerEntryLayout): string | null {
  if (layout.isPackaged || /[\\/]app\.asar(\.unpacked)?([\\/]|$)/.test(layout.moduleDir)) {
    return null
  }
  const outDir = dirname(layout.moduleDir)
  if (basename(layout.moduleDir) === 'main' && basename(outDir) === 'out') {
    return dirname(outDir)
  }
  // Unbundled source runs (Vitest/tsx) execute from `<checkout>/src/main/...`, never packaged installs.
  const srcMainMatch = /^(.*)[\\/]src[\\/]main(?:[\\/]|$)/.exec(layout.moduleDir)
  return srcMainMatch?.[1] || null
}

/**
 * Directory of the plain-Node/Bun entry script, or null. Electron's argv[1] is a user argument
 * (a flag, URL or opened path), and a relative value would resolve against process.cwd().
 */
export function resolveEntryScriptDir(
  scriptArg: string | undefined = process.argv[1],
  isElectron: boolean = typeof process.versions.electron === 'string'
): string | null {
  if (isElectron || !scriptArg || !isAbsolute(scriptArg) || isBunVirtualPath(scriptArg)) {
    return null
  }
  return dirname(scriptArg)
}
