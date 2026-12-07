import { createElement, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { STATUS_COLORS } from '../../../../lib/source-control/paths/git-path-decoration'
import { STATUS_LABELS } from '../../../../../../shared/git/status/git-status-labels'
import {
  toPermanentSourceControlRowOpenEvent,
  toSourceControlRowOpenEvent,
  type SourceControlRowOpenEvent
} from '../listing/split-open'
import { FileTypeIcon } from '@/components/icons/FileTypeIcon'
import { basename, dirname } from '@/lib/path'
import { useIntlLocale, useTranslate } from '@/i18n/use-translate'
import { formatGitHistoryTimestamp } from './git-history-format'
import type { GitBranchChangeEntry } from '../../../../../../shared/git/diff/git-diff-compare-types'
import type { GitFileStatus } from '../../../../../../shared/git/status/git-status-types'
import {
  buildSourceControlTree,
  compactSourceControlTree,
  flattenSourceControlTree,
  type SourceControlTreeNode
} from '../../../../../../shared/source-control/listing/source-control-tree'
import { SourceControlBranchTreeDirectoryRow } from '../listing/tree-directory-rows'
import {
  getSourceControlRowHighlightClass,
  SOURCE_CONTROL_TREE_FILE_PADDING_PX,
  SOURCE_CONTROL_TREE_INDENT_PX
} from '../listing/row-layout'
import { cn } from '@/lib/class-names'

export type GitHistoryCommitFilesState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; entries: GitBranchChangeEntry[] }

export type GitHistoryCommitFilesViewMode = 'list' | 'tree'

/** The file whose diff is showing, and a counter whose change reveals it inside collapsed folders. */
type ActiveCommitFile = { activePath?: string | null; locateRequest?: number }

type CommitTreeNodes = readonly SourceControlTreeNode<GitBranchChangeEntry, string>[]

function ancestorDirectoryKeys(nodes: CommitTreeNodes, path: string): Set<string> {
  const keys = new Set<string>()
  const visit = (list: CommitTreeNodes): void => {
    for (const node of list) {
      if (node.type === 'directory' && path.startsWith(`${node.path}/`)) {
        keys.add(node.key)
        visit(node.children)
      }
    }
  }
  visit(nodes)
  return keys
}

const LIST_ROW_PADDING_PX = 36

function CommitFileRow({
  entry,
  onOpen,
  paddingLeft = LIST_ROW_PADDING_PX,
  showDirectory = true,
  isOpenFile = false
}: {
  entry: GitBranchChangeEntry
  onOpen: (entry: GitBranchChangeEntry, event: SourceControlRowOpenEvent) => void
  paddingLeft?: number
  /** Tree rows already show their folder, so the path hint would repeat it. */
  showDirectory?: boolean
  isOpenFile?: boolean
}): React.JSX.Element {
  const status = entry.status as GitFileStatus
  const fileName = basename(entry.path)
  const parentDir = dirname(entry.path)
  const dirPath = parentDir === '.' ? '' : parentDir

  return (
    <button
      type="button"
      className={cn(
        'group flex w-full min-w-0 cursor-pointer items-center gap-1 py-1 pr-3 text-left text-xs transition-colors',
        getSourceControlRowHighlightClass(isOpenFile)
      )}
      style={{ paddingLeft }}
      title={entry.path}
      data-testid="git-history-commit-file"
      data-current={isOpenFile ? 'true' : undefined}
      onClick={(event) => onOpen(entry, toSourceControlRowOpenEvent(event))}
      onDoubleClick={(event) => onOpen(entry, toPermanentSourceControlRowOpenEvent(event))}
    >
      {createElement(FileTypeIcon, {
        filePath: entry.path,
        className: 'size-3.5 shrink-0',
        style: { color: STATUS_COLORS[status] }
      })}
      <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
        <span className="min-w-0 truncate text-left text-foreground" dir="rtl">
          <bdi>{fileName}</bdi>
        </span>
        {showDirectory && dirPath && (
          <span
            className="min-w-0 flex-1 truncate text-left text-2xs text-muted-foreground"
            dir="rtl"
          >
            <bdi>{dirPath}</bdi>
          </span>
        )}
      </span>
      <span className="shrink-0 font-mono text-2xs text-[color:var(--git-decoration-added)]">
        {entry.added !== undefined ? `+${entry.added}` : ''}
      </span>
      <span className="shrink-0 font-mono text-2xs text-[color:var(--git-decoration-deleted)]">
        {entry.removed !== undefined ? `−${entry.removed}` : ''}
      </span>
      <span
        className="w-4 shrink-0 text-center text-[10px] font-bold"
        style={{ color: STATUS_COLORS[status] }}
      >
        {STATUS_LABELS[status]}
      </span>
    </button>
  )
}

function CommitFilesTree({
  entries,
  onOpenFile,
  activePath,
  locateRequest
}: {
  entries: GitBranchChangeEntry[]
  onOpenFile: (entry: GitBranchChangeEntry, event: SourceControlRowOpenEvent) => void
} & ActiveCommitFile): React.JSX.Element {
  const [collapsedKeys, setCollapsedKeys] = useState<ReadonlySet<string>>(() => new Set())
  const roots = useMemo(
    () => compactSourceControlTree(buildSourceControlTree('branch', entries)),
    [entries]
  )
  const handledLocateRef = useRef(locateRequest)
  // Why: a layout effect re-renders before paint, so a locate scheduled for the next frame finds the row.
  useLayoutEffect(() => {
    if (locateRequest === handledLocateRef.current) {
      return
    }
    handledLocateRef.current = locateRequest
    if (activePath) {
      const ancestors = ancestorDirectoryKeys(roots, activePath)
      setCollapsedKeys((prev) => new Set([...prev].filter((key) => !ancestors.has(key))))
    }
  }, [locateRequest, activePath, roots])
  const rows = useMemo(() => flattenSourceControlTree(roots, collapsedKeys), [roots, collapsedKeys])
  const toggle = (key: string): void => {
    setCollapsedKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }
  return (
    <>
      {rows.map((node) =>
        node.type === 'directory' ? (
          <SourceControlBranchTreeDirectoryRow
            key={node.key}
            node={node}
            isCollapsed={collapsedKeys.has(node.key)}
            onToggle={() => toggle(node.key)}
          />
        ) : (
          <CommitFileRow
            key={node.key}
            entry={node.entry}
            onOpen={onOpenFile}
            paddingLeft={
              node.depth * SOURCE_CONTROL_TREE_INDENT_PX + SOURCE_CONTROL_TREE_FILE_PADDING_PX
            }
            showDirectory={false}
            isOpenFile={node.entry.path === activePath}
          />
        )
      )}
    </>
  )
}

function CommitFilesBody({
  state,
  viewMode,
  onOpenFile,
  onOpenAll,
  activePath,
  locateRequest
}: {
  state: GitHistoryCommitFilesState
  viewMode: GitHistoryCommitFilesViewMode
  onOpenFile: (entry: GitBranchChangeEntry, event: SourceControlRowOpenEvent) => void
  onOpenAll?: () => void
} & ActiveCommitFile): React.JSX.Element {
  const t = useTranslate()
  if (state.status === 'loading') {
    return <div className="h-6" />
  }

  if (state.status === 'error') {
    return (
      <div className="py-1 pl-9 pr-3 text-[11px] text-destructive" title={state.error}>
        {state.error}
      </div>
    )
  }

  if (state.entries.length === 0) {
    return (
      <div className="py-1 pl-9 pr-3 text-[11px] text-muted-foreground">
        {t(
          'auto.components.right.sidebar.GitHistoryCommitFiles.b2c3d4e5f6',
          'No file changes in this commit'
        )}
      </div>
    )
  }

  return (
    <>
      {viewMode === 'tree' ? (
        <CommitFilesTree
          entries={state.entries}
          onOpenFile={onOpenFile}
          activePath={activePath}
          locateRequest={locateRequest}
        />
      ) : (
        state.entries.map((entry) => (
          <CommitFileRow
            key={entry.path}
            entry={entry}
            onOpen={onOpenFile}
            isOpenFile={entry.path === activePath}
          />
        ))
      )}
      {onOpenAll && (
        <button
          type="button"
          className="flex w-full items-center gap-1 py-1 pl-9 pr-3 text-left text-[11px] text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground"
          onClick={onOpenAll}
        >
          <ArrowUpRight className="size-3 shrink-0" />
          <span>
            {t(
              'auto.components.right.sidebar.GitHistoryCommitFiles.c3d4e5f6a7',
              'Open all changes'
            )}
          </span>
        </button>
      )}
    </>
  )
}

export function GitHistoryCommitFiles({
  state,
  author,
  timestamp,
  viewMode = 'list',
  onOpenFile,
  onOpenAll,
  activePath,
  locateRequest
}: {
  state: GitHistoryCommitFilesState
  author?: string
  timestamp?: number
  viewMode?: GitHistoryCommitFilesViewMode
  onOpenFile: (entry: GitBranchChangeEntry, event: SourceControlRowOpenEvent) => void
  onOpenAll?: () => void
} & ActiveCommitFile): React.JSX.Element {
  const intlLocale = useIntlLocale()
  const meta = [author, formatGitHistoryTimestamp(timestamp, intlLocale)]
    .filter(Boolean)
    .join(' · ')
  return (
    <div className="border-l border-border/60 bg-muted/20">
      {meta && <div className="py-1 pl-9 pr-3 text-[11px] text-muted-foreground">{meta}</div>}
      <CommitFilesBody
        state={state}
        viewMode={viewMode}
        onOpenFile={onOpenFile}
        onOpenAll={onOpenAll}
        activePath={activePath}
        locateRequest={locateRequest}
      />
    </div>
  )
}
