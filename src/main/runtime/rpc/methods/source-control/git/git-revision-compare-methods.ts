import { defineMethod } from '../../../core'
import { GitRevisionCompareParams } from '../../../../../../shared/rpc-contract/git-revision-compare-params'

/** Git Log "Compare Versions": git.commitCompare against any base commit. */
export const GIT_REVISION_COMPARE_METHODS = [
  defineMethod({
    name: 'git.revisionCompare',
    permission: 'workspace',
    params: GitRevisionCompareParams,
    handler: async (params, { runtime }) =>
      runtime.getRuntimeGitRevisionCompare(params.worktree, params.commitId, params.baseCommitId)
  })
]
