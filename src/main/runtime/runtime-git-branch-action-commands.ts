import type {
  GitBranchAction,
  GitBranchActionResult
} from '../../shared/git-branch-action/git-branch-action-types'
import { setGitCherryPickRecordOriginSource } from '../git/git-cherry-pick-record-origin'
import {
  requireRuntimeGitProvider,
  type RuntimeGitCommandHost
} from './integrations/git/runtime-git-command-target'

/** The runtime hands over its whole settings object; a missing key means the default (on). */
function recordsCherryPickOrigin(settings: object): boolean {
  return !('gitCherryPickRecordOrigin' in settings) || settings.gitCherryPickRecordOrigin !== false
}

export class RuntimeGitBranchActionCommands {
  constructor(private readonly host: RuntimeGitCommandHost) {
    // Why: every host that runs git builds one runtime, so upstream's cherry-pick (Git Graph) reads
    // this host's -x setting here, local and remote alike.
    setGitCherryPickRecordOriginSource(() => recordsCherryPickOrigin(host.getRuntimeSettings()))
  }

  async runRuntimeGitBranchAction(
    worktreeSelector: string,
    action: GitBranchAction
  ): Promise<GitBranchActionResult> {
    const target = await this.host.resolveRuntimeGitTarget(worktreeSelector)
    return requireRuntimeGitProvider(target).runBranchAction(target.worktree.path, action)
  }
}
