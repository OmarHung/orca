import type { GitCommitCompareResult } from '../../shared/git/diff/git-diff-compare-types'
import { getRevisionCompare } from '../git/git-revision-compare'
import {
  localGitOptionsForTarget,
  requireLocalRuntimeGitRoute,
  type RuntimeGitCommandHost
} from './integrations/git/runtime-git-command-target'

export class RuntimeGitRevisionCompareCommands {
  constructor(private readonly host: RuntimeGitCommandHost) {}

  // Why: same host check and git options as requireRuntimeGitProvider(target).getCommitCompare.
  async getRuntimeGitRevisionCompare(
    worktreeSelector: string,
    commitId: string,
    baseCommitId: string
  ): Promise<GitCommitCompareResult> {
    const target = await this.host.resolveRuntimeGitTarget(worktreeSelector)
    requireLocalRuntimeGitRoute(target)
    return getRevisionCompare(target.worktree.path, commitId, baseCommitId, {
      ...localGitOptionsForTarget(target),
      admissionTier: 'interactive'
    })
  }
}
