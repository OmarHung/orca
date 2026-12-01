import { FullGitObjectId, GitCommitCompare } from './source-control/git-params'

/** git.commitCompare's params plus the commit the change list starts from. */
export const GitRevisionCompareParams = GitCommitCompare.extend({ baseCommitId: FullGitObjectId })
