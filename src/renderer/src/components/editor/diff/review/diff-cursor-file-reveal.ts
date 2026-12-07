import { useAppStore } from '@/store/index'
import type { OpenFile } from '@/store/slices/editor/types/open-file'
import { scheduleEditorLineReveal } from '@/store/slices/editor/focus/editor-focus-reveal'
import { readRuntimeFileContent } from '@/runtime/files/reads/runtime-file-read-client'
import { requireRuntimeTargetForFileOwner } from '@/lib/files/access/file-owner-runtime-target'
import { getConnectionIdForFile } from '@/lib/workspace/ownership/connection-context'
import { editorTabFileAccess } from '@/lib/files/access/local-file-access'
import { mapLineBetweenTexts, type DiffCursor } from './diff-cursor-position'

/** The text the file tab shows: its unsaved draft, else the file on its host. */
async function readFileTabText(fileId: string): Promise<string | null> {
  const state = useAppStore.getState()
  const draft = state.editorDrafts[fileId]
  if (draft !== undefined) {
    return draft
  }
  const file = state.openFiles.find((entry) => entry.id === fileId)
  if (!file) {
    return null
  }
  const result = await readRuntimeFileContent({
    target: requireRuntimeTargetForFileOwner(state, file.worktreeId, file.runtimeEnvironmentId),
    filePath: file.filePath,
    relativePath: file.relativePath,
    worktreeId: file.worktreeId,
    connectionId: getConnectionIdForFile(file.worktreeId, file.filePath) ?? undefined,
    expectedExternalSshTargetId: file.externalSshTargetId,
    access: editorTabFileAccess(state, file)
  })
  return result.isBinary ? null : result.content
}

/** Reveals the diff's cursor in the file tab its "Open file" opened. */
export async function revealDiffCursorInFileTab(
  diffFile: OpenFile,
  cursor: DiffCursor,
  fileTabId: string
): Promise<void> {
  // Why: only an unstaged diff shows the working tree; commit, branch and staged sides are snapshots the file may have moved past.
  const fileText =
    diffFile.diffSource === 'unstaged'
      ? cursor.modifiedText
      : // Why: the tab's own load reports a failed read; the reveal then keeps the diff's line.
        ((await readFileTabText(fileTabId).catch(() => null)) ?? cursor.modifiedText)
  const line = mapLineBetweenTexts(cursor.sideText, fileText, cursor.lineNumber)
  scheduleEditorLineReveal(
    useAppStore.getState,
    diffFile.filePath,
    line,
    cursor.column,
    fileTabId,
    {
      canApply: () => useAppStore.getState().activeFileId === fileTabId
    }
  )
}
