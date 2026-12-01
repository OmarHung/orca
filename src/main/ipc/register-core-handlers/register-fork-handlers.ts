import type { Store } from '../../persistence/loading-store/store'
import { registerDebugHandlers } from '../../debug/debug-ipc'
import { registerCodeNavigationHandlers } from '../../code-navigation/code-navigation-ipc'
import { registerDatabaseHandlers } from '../../database/database-ipc'
import { registerSftpHandlers } from '../../sftp/sftp-ipc'
import { registerSshVpnHandlers } from '../../ssh-vpn/ssh-vpn-ipc'
import { registerForkUpdateChangelogHandlers } from '../../fork-source-update/fork-update-changelog-ipc'
import { registerMondayHandlers } from '../../monday/monday-ipc'
import { registerNgrokHandlers } from '../../ngrok/ngrok-ipc'

/** IPC channels only this fork adds; registerCoreHandlers calls it once, like the upstream ones. */
export function registerForkHandlers(store: Store): void {
  registerDebugHandlers(() => store.getSettings())
  registerDatabaseHandlers()
  registerSftpHandlers()
  registerSshVpnHandlers()
  registerCodeNavigationHandlers()
  registerForkUpdateChangelogHandlers(store)
  registerMondayHandlers()
  registerNgrokHandlers()
}
