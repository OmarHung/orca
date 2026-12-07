import { useAppStore } from '@/store'
import { openFileIndex } from '@/store/slices/editor/tabs/workspace-editor-files'

export type CommitDiffRange = { commitOid: string; parentOid: string | null }

/** The file the active editor tab diffs for this commit range, so its row stays selected. */
export function useActiveCommitDiffPath(
  worktreeId: string | null,
  range: CommitDiffRange | null
): string | null {
  const commitOid = range?.commitOid ?? null
  const parentOid = range?.parentOid ?? null
  return useAppStore((s) => {
    if (!worktreeId || !commitOid || s.activeTabTypeByWorktree?.[worktreeId] !== 'editor') {
      return null
    }
    const fileId = s.activeFileIdByWorktree?.[worktreeId]
    const file = fileId ? openFileIndex(s.openFiles).get(fileId) : undefined
    const compare = file?.diffSource === 'commit' ? file.commitCompare : undefined
    return file?.worktreeId === worktreeId &&
      compare?.commitOid === commitOid &&
      compare.parentOid === parentOid
      ? file.relativePath
      : null
  })
}
