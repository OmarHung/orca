import React, { useCallback, useRef, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { translate } from '@/i18n/i18n'

/** Centers the open file's row inside its own list, leaving outer panels unscrolled. */
function centerCurrentRow(container: HTMLElement | null): void {
  const row = container?.querySelector<HTMLElement>('[data-current="true"]')
  if (!container || !row) {
    return
  }
  const box = container.getBoundingClientRect()
  const rect = row.getBoundingClientRect()
  container.scrollTop += rect.top - box.top - (box.height - rect.height) / 2
}

/** The file list's scroll box, and a locate that first opens folders hiding the row, then centers it. */
export function useGitLogFileLocate(): {
  filesRef: React.RefObject<HTMLDivElement | null>
  locateRequest: number
  locate: () => void
} {
  const filesRef = useRef<HTMLDivElement | null>(null)
  const [locateRequest, setLocateRequest] = useState(0)
  const locate = useCallback(() => {
    setLocateRequest((request) => request + 1)
    // Why: the tree opens collapsed folders while committing the request, before this frame.
    requestAnimationFrame(() => centerCurrentRow(filesRef.current))
  }, [])
  return { filesRef, locateRequest, locate }
}

export function GitLogLocateFileButton({
  canLocate,
  onLocate
}: {
  canLocate: boolean
  onLocate: () => void
}): React.JSX.Element {
  const label = translate('bottomPanel.gitLog.locateCurrentFile', 'Locate current file')
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      disabled={!canLocate}
      data-testid="git-log-files-locate"
      onClick={onLocate}
    >
      <LocateFixed />
    </Button>
  )
}
