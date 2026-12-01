import { broadcastWhenWslDistroRunning } from './preflight/preflight-wsl-refusal-retry'
import type { BrowserWindow } from 'electron'
import { ipcMain } from 'electron'
import type { Store } from '../persistence/loading-store/store'
import { registerLazyIpcHandleGroup } from './lazy-ipc-handle-group'
import type { OrcaRuntimeService } from '../runtime/orca-runtime'
import { REPO_CATALOG_IPC_INVOKE_CHANNELS } from '../../shared/backend/backend-worktree-ipc-channels'
import { registerCatalogHandlers } from '../backend/backend-catalog-ipc-registration'
import { registerRepoRelocateHandler } from './repos/repo-relocate-handler'

const REPO_FOLDER_PICKER_CHANNELS = [
  'repos:pickFolder',
  'repos:pickFolders',
  'repos:pickDirectory'
] as const

export function registerRepoHandlers(
  mainWindow: BrowserWindow,
  store: Store,
  runtime: OrcaRuntimeService
): void {
  // macOS window recreation re-registers these handlers.
  for (const channel of [...REPO_CATALOG_IPC_INVOKE_CHANNELS, ...REPO_FOLDER_PICKER_CHANNELS]) {
    ipcMain.removeHandler(channel)
  }
  ipcMain.removeHandler('repos:relocate')
  registerCatalogHandlers(
    mainWindow,
    store,
    runtime,
    ipcMain,
    registerLazyIpcHandleGroup,
    broadcastWhenWslDistroRunning
  )
  registerRepoRelocateHandler(mainWindow, store, runtime)
  registerLazyIpcHandleGroup(REPO_FOLDER_PICKER_CHANNELS, async (ipc) => {
    const { registerRepoFolderPickerHandlers, newestLocalProjectParent } =
      await import('./repos/repo-folder-picker-handlers')
    registerRepoFolderPickerHandlers(
      () => mainWindow,
      () => newestLocalProjectParent(store.getRepos()),
      ipc
    )
  })
}
