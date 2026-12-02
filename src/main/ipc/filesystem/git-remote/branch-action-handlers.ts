import { ipcMain } from 'electron'
import { parseGitBranchAction } from '../../../../shared/git-branch-action/git-branch-action-parse'
import type { GitBranchActionResult } from '../../../../shared/git-branch-action/git-branch-action-types'
import { runLocalGitBranchAction } from '../../../git/git-branch-action'
import { requireReachableGitRoute } from '../../../providers/execution-host-provider-dispatch'
import { getConnectionExecutionHostId } from '../../../../shared/execution-host/execution-host'
import { resolveRegisteredWorktreePath } from '../../worktrees/removal/registered-worktree-roots-cache'
import { getLocalGitOptionsForRegisteredWorktree } from '../../worktrees/local-worktree-runtime-options'
import type { FilesystemHandlerContext } from '../filesystem-handler-context'
import type { IpcHandleRegistrar } from '../../lazy-ipc-handle-group'

/** Git Log branch/commit actions (checkout, merge, rebase, reset…) on this host's worktrees. */
export function registerGitBranchActionHandlers(
  context: FilesystemHandlerContext,
  ipc: IpcHandleRegistrar = ipcMain
): void {
  const { store } = context

  ipc.handle(
    'git:branchAction',
    async (
      _event,
      args: { worktreePath: string; action: unknown; connectionId?: string }
    ): Promise<GitBranchActionResult> => {
      const action = parseGitBranchAction(args.action)
      requireReachableGitRoute(getConnectionExecutionHostId(args.connectionId))
      const worktreePath = await resolveRegisteredWorktreePath(args.worktreePath, store)
      const gitOptions = getLocalGitOptionsForRegisteredWorktree(
        store,
        args.worktreePath,
        worktreePath
      )
      return runLocalGitBranchAction(worktreePath, action, gitOptions)
    }
  )
}
