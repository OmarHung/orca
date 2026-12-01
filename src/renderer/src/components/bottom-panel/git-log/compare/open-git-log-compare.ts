import { toast } from 'sonner'
import { useAppStore } from '@/store'
import { translate } from '@/i18n/i18n'
import { callRuntimeRpc } from '@/runtime/rpc/calls/runtime-rpc-call'
import { RuntimeRpcCallError } from '@/runtime/rpc/calls/runtime-rpc-result'
import { toRuntimeWorktreeSelector } from '@/runtime/rpc/targets/runtime-worktree-selector'
import type { RuntimeGitContext } from '@/runtime/source-control/git/runtime-git-client-context'
import type { GitCommitCompareResult } from '../../../../../../shared/git/diff/git-diff-compare-types'
import {
  compareTabLabel,
  isSameCompareTarget,
  type GitLogCompareTarget
} from './git-log-compare-target'

export type GitLogCompareContext = RuntimeGitContext & { worktreeId: string; worktreePath: string }

const REVISION_COMPARE_TIMEOUT_MS = 15_000

// Why: a host from before this feature has no git.revisionCompare handler.
function hostTooOldError(error: unknown): unknown {
  if (!(error instanceof RuntimeRpcCallError) || error.code !== 'method_not_found') {
    return error
  }
  return new Error(
    translate(
      'bottomPanel.gitLog.compare.hostTooOld',
      'Update Orca on this host to compare two revisions.'
    )
  )
}

/** base..target file changes; local, remote and web targets all go through the runtime RPC. */
export async function loadGitLogCompare(
  context: GitLogCompareContext,
  base: GitLogCompareTarget,
  target: GitLogCompareTarget
): Promise<GitCommitCompareResult> {
  const result = await callRuntimeRpc<GitCommitCompareResult>(
    context.target,
    'git.revisionCompare',
    {
      worktree: toRuntimeWorktreeSelector(context.worktreeId),
      commitId: target.oid,
      baseCommitId: base.oid
    },
    { timeoutMs: REVISION_COMPARE_TIMEOUT_MS }
  ).catch((error: unknown) => {
    throw hostTooOldError(error)
  })
  if (result.summary.status !== 'ready') {
    throw new Error(result.summary.errorMessage ?? 'Compare failed.')
  }
  return result
}

export function openGitLogCompareResult(
  context: GitLogCompareContext,
  base: GitLogCompareTarget,
  target: GitLogCompareTarget,
  result: GitCommitCompareResult
): void {
  const label = compareTabLabel(base, target)
  useAppStore
    .getState()
    .openCommitAllDiffs(
      context.worktreeId,
      context.worktreePath,
      result.summary,
      result.entries,
      label,
      '',
      { compareLabel: label }
    )
}

/** Opens base → target as a combined diff tab, the same view a single commit gets. */
export async function openGitLogCompare(
  context: GitLogCompareContext,
  base: GitLogCompareTarget,
  target: GitLogCompareTarget
): Promise<void> {
  if (isSameCompareTarget(base, target)) {
    toast.info(translate('bottomPanel.gitLog.compare.identical', 'Both sides are the same commit.'))
    return
  }
  try {
    openGitLogCompareResult(context, base, target, await loadGitLogCompare(context, base, target))
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : translate('bottomPanel.gitLog.compare.failed', 'Could not compare these revisions.')
    )
  }
}
