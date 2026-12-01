import type { editor } from 'monaco-editor'
import { useDocumentDarkTheme } from '@/hooks/theme/use-document-dark-theme'
import { DebugValueHoverWidget } from '../../debug/DebugValueHoverWidget'
import { useMonacoDebugDecorations } from '../../debug/use-monaco-debug-decorations'
import type { MonacoGitSurface } from '../change-markers/monaco-git-surface-props'
import { useMonacoChangeMarkers } from '../change-markers/use-monaco-change-markers'
import { useMonacoRevisionCompareActions } from '../revision-compare/use-monaco-revision-compare-actions'

export type MonacoForkProps = {
  // Why: the Edit view's git inputs (change-marker gutter, revision compare); absent elsewhere.
  git?: MonacoGitSurface
}

/** Fork editor features kept out of MonacoEditor: debug values, change markers, revision compare. */
export function MonacoForkLayer({
  editor: mountedEditor,
  filePath,
  language,
  git
}: MonacoForkProps & {
  editor: editor.IStandaloneCodeEditor | null
  filePath: string
  language: string
}): React.JSX.Element {
  const isDark = useDocumentDarkTheme()
  useMonacoDebugDecorations(mountedEditor, filePath, language)
  useMonacoChangeMarkers(mountedEditor, git?.changeMarkersBaseline ?? null, language, isDark)
  useMonacoRevisionCompareActions(
    mountedEditor,
    git?.fileId ?? '',
    git?.worktreeId,
    git?.gitRelativePath ?? null
  )
  return <DebugValueHoverWidget editor={mountedEditor} filePath={filePath} language={language} />
}
