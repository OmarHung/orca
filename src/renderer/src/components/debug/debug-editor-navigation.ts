import { useAppStore } from '@/store'
import { detectLanguage } from '../../../../shared/editor-language/editor-language-detect'
import { getRelativePathInsideRoot } from '@/lib/path'
import { findFirstIndexedWorktree as findWorktreeById } from '@/lib/workspace/ownership/worktree-runtime-owner-index'
import { scheduleEditorLineReveal } from '@/store/slices/editor/focus/editor-focus-reveal'

/** Opens the file the debugger paused in and scrolls to the paused line. */
export function revealDebugLocation(worktreeId: string, filePath: string, line: number): void {
  const state = useAppStore.getState()
  const worktree = findWorktreeById(state.worktreesByRepo, worktreeId)
  const relativePath = getRelativePathInsideRoot(filePath, worktree?.path ?? null) ?? filePath
  const opened = state.openFile(
    {
      filePath,
      relativePath,
      worktreeId,
      language: detectLanguage(filePath),
      mode: 'edit'
    },
    { targetGroupId: state.activeGroupIdByWorktree?.[worktreeId] }
  )
  const reveal = (fileId: string | undefined): void =>
    scheduleEditorLineReveal(useAppStore.getState, filePath, line, 1, fileId)
  // Why: openFile resolves later when the file's identity needs a check first.
  if (typeof opened === 'string') {
    reveal(opened)
  } else {
    void opened.then(reveal)
  }
}
