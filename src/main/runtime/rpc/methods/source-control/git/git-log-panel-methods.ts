import { defineMethod } from '../../../core'
import { GitHistory } from '../../../../../../shared/rpc-contract/source-control/git-params'
import { GitBranchActionParams } from '../../../../../../shared/rpc-contract/git-branch-action-params'
import { GitRevisionCompareParams } from '../../../../../../shared/rpc-contract/git-revision-compare-params'

/** Git Log panel: history with fork filters, branch actions and "Compare Versions". */
export const GIT_LOG_PANEL_METHODS = [
  defineMethod({
    name: 'git.history',
    permission: 'workspace',
    share: 'not-shared',
    params: GitHistory,
    handler: async (params, { runtime }) =>
      runtime.getRuntimeGitHistory(
        params.worktree,
        {
          limit: params.limit,
          baseRef: params.baseRef,
          branchOnly: params.branchOnly,
          branchListOnly: params.branchListOnly,
          refs: params.refs,
          historyToken: params.historyToken,
          skip: params.skip,
          revision: params.revision,
          allBranches: params.allBranches,
          includeRefs: params.includeRefs,
          path: params.path,
          markCherryPicks: params.markCherryPicks,
          markUnpushed: params.markUnpushed
        },
        params.wakeWslDistro === true
      )
  }),
  defineMethod({
    name: 'git.branchAction',
    permission: 'workspace',
    share: 'not-shared',
    params: GitBranchActionParams,
    handler: async (params, { runtime }) =>
      runtime.runRuntimeGitBranchAction(params.worktree, params.action)
  }),
  defineMethod({
    name: 'git.revisionCompare',
    permission: 'workspace',
    share: 'not-shared',
    params: GitRevisionCompareParams,
    handler: async (params, { runtime }) =>
      runtime.getRuntimeGitRevisionCompare(params.worktree, params.commitId, params.baseCommitId)
  })
]
