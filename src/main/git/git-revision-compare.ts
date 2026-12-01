import type { GitCommitCompareResult } from '../../shared/git/diff/git-diff-compare-types'
import type { GitRuntimeOptions } from './command-runner/git-runtime-options'
import { loadCommitChanges } from './source-control/comparisons/branch-change-entries'
import { resolveRefOid } from './source-control/comparisons/compare-ref-oids'

/** getCommitCompare's result for base..commit, with any commit standing in for the first parent. */
export async function getRevisionCompare(
  worktreePath: string,
  commitId: string,
  baseCommitId: string,
  options: GitRuntimeOptions = {}
): Promise<GitCommitCompareResult> {
  const commitOid = await resolveRefOid(worktreePath, `${commitId}^{commit}`, options).catch(
    () => null
  )
  if (commitOid === null) {
    return {
      summary: {
        commitOid: '',
        parentOid: null,
        compareRef: commitId,
        baseRef: 'parent',
        changedFiles: 0,
        status: 'invalid-commit',
        errorMessage: `Commit ${commitId} could not be resolved in this repository.`
      },
      entries: []
    }
  }

  const unresolved = {
    commitOid,
    parentOid: null,
    compareRef: commitOid.slice(0, 7),
    baseRef: 'empty tree',
    changedFiles: 0
  }
  try {
    const parentOid = await resolveRefOid(worktreePath, `${baseCommitId}^{commit}`, options)
    const entries = await loadCommitChanges(worktreePath, parentOid, commitOid, options)
    const baseRef = parentOid.slice(0, 7)
    return {
      summary: { ...unresolved, parentOid, baseRef, changedFiles: entries.length, status: 'ready' },
      entries
    }
  } catch (error) {
    return {
      summary: {
        ...unresolved,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Failed to load commit diff'
      },
      entries: []
    }
  }
}
