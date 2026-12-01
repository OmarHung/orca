import type { DebugApi } from './api/debug-api'
import type { CodeNavigationApi } from './api/code-navigation-api'
import type { DatabaseApi } from './api/database-api'
import type { MondayApi } from './api/monday-api'
import type { ForkUpdateChangelogApi } from './api/fork-update-changelog-api'
import type { SftpApi } from './api/sftp-api'
import type { SshCommandsApi } from './api/ssh-commands-api'
import type { SshVpnApi } from './api/ssh-vpn-api'
import type { NgrokApi } from './api/ngrok-api'
import type { PythonApi } from './api/python-api'
import type { DotnetContainerApi } from './api/dotnet-container-api'

/** `window.api` keys only this fork adds; PreloadApi intersects them in. */
export type ForkPreloadApi = {
  debug: DebugApi
  codeNavigation: CodeNavigationApi
  database: DatabaseApi
  monday: MondayApi
  forkUpdateChangelog: ForkUpdateChangelogApi
  sftp: SftpApi
  sshCommands: SshCommandsApi
  sshVpn: SshVpnApi
  ngrok: NgrokApi
  python: PythonApi
  dotnetContainer: DotnetContainerApi
}
