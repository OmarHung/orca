import type { ForkPreloadApi } from './fork-preload-api-types'
import { debugApi } from './api/debug-bridge'
import { codeNavigationApi } from './api/code-navigation-bridge'
import { databaseApi } from './api/database-bridge'
import { mondayApi } from './api/monday-bridge'
import { forkUpdateChangelogApi } from './api/fork-update-changelog-bridge'
import { sftpApi } from './api/sftp-bridge'
import { sshCommandsApi } from './api/ssh-commands-bridge'
import { sshVpnApi } from './api/ssh-vpn-bridge'
import { ngrokApi } from './api/ngrok-bridge'
import { pythonApi } from './api/python-bridge'
import { dotnetContainerApi } from './api/dotnet-container-bridge'

/** Spread into the preload `api` object, so the upstream bridge list carries one fork line. */
export const forkPreloadApi = {
  debug: debugApi,
  codeNavigation: codeNavigationApi,
  database: databaseApi,
  monday: mondayApi,
  forkUpdateChangelog: forkUpdateChangelogApi,
  sftp: sftpApi,
  sshCommands: sshCommandsApi,
  sshVpn: sshVpnApi,
  ngrok: ngrokApi,
  python: pythonApi,
  dotnetContainer: dotnetContainerApi
} satisfies ForkPreloadApi
