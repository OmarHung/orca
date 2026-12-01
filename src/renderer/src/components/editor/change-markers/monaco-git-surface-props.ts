import type { OpenFile } from '@/store/slices/editor/types/open-file'
import type { GitDiffResult } from '../../../../../shared/git/diff/git-diff-compare-types'
import { canUseChangesModeForFile } from '../view-mode/editor-panel-file-mode'
import { getChangeMarkersBaseline } from './change-markers-baseline'

export type MonacoGitSurface = {
  fileId: string
  worktreeId: string | undefined
  // Why: HEAD text for the change-marker gutter; null leaves the gutter plain.
  changeMarkersBaseline: string | null
  // Why: worktree-relative path for git features (compare); null turns them off.
  gitRelativePath: string | null
}

/** The git inputs the Edit view's Monaco reads: its change-marker baseline and the path revision compare reads. */
export function monacoGitSurfaceProps(
  file: OpenFile,
  diff: GitDiffResult | undefined,
  showChangeMarkers: boolean
): { git: MonacoGitSurface } {
  return {
    git: {
      fileId: file.id,
      worktreeId: file.worktreeId,
      changeMarkersBaseline: showChangeMarkers ? getChangeMarkersBaseline(diff) : null,
      gitRelativePath:
        canUseChangesModeForFile(file) && file.readOnly !== true ? file.relativePath : null
    }
  }
}
