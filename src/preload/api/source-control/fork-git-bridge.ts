import { ipcRenderer } from 'electron'
import type {
  GitBranchAction,
  GitBranchActionResult
} from '../../../shared/git-branch-action/git-branch-action-types'

/** Fork git calls, merged into the upstream `git` bridge in preload/index.ts. */
export const forkGitApi = {
  branchAction: (args: {
    worktreePath: string
    action: GitBranchAction
    connectionId?: string
  }): Promise<GitBranchActionResult> => ipcRenderer.invoke('git:branchAction', args)
}
