import type { GitHistoryOptions } from '../../../shared/git/history/git-history-types'

type ForkGitHistoryOptions = Pick<
  GitHistoryOptions,
  'revision' | 'allBranches' | 'includeRefs' | 'path' | 'markCherryPicks' | 'markUnpushed'
>

/** The fork's Git Log options the renderer may set, with loose values normalized. */
export function readForkGitHistoryIpcOptions(args: GitHistoryOptions): ForkGitHistoryOptions {
  return {
    revision: typeof args.revision === 'string' ? args.revision : null,
    allBranches: args.allBranches === true,
    includeRefs: args.includeRefs === true,
    path: typeof args.path === 'string' ? args.path : null,
    markCherryPicks: args.markCherryPicks === true,
    markUnpushed: args.markUnpushed === true
  }
}
