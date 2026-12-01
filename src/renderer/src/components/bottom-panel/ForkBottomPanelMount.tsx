import { lazy, Suspense } from 'react'
import { RecoverableRenderErrorBoundary } from '../error-boundaries/RecoverableRenderErrorBoundary'
import { useTranslate } from '@/i18n/use-translate'
import { useBottomPanelLayout } from './bottom-panel-layout-store'

const BottomPanel = lazy(() =>
  import('./BottomPanel').then((module) => ({
    default: module.BottomPanel
  }))
)

/** Why a sibling of the sidebar row: the panel spans the full window width like a JetBrains tool window. */
export function ForkBottomPanelMount(): React.JSX.Element | null {
  const t = useTranslate()
  const bottomPanelOpen = useBottomPanelLayout((s) => s.open)
  if (!bottomPanelOpen) {
    return null
  }
  return (
    <Suspense fallback={null}>
      <RecoverableRenderErrorBoundary
        boundaryId="bottom-panel"
        // Why reuse: a new surface id needs a main-side allowlist entry.
        surface="terminal-workbench"
        resetKey="bottom-panel"
        title={t('bottomPanel.error.title', 'The bottom panel hit an error.')}
        description={t(
          'bottomPanel.error.description',
          'Retry the panel or hide it to keep working.'
        )}
      >
        <BottomPanel />
      </RecoverableRenderErrorBoundary>
    </Suspense>
  )
}
