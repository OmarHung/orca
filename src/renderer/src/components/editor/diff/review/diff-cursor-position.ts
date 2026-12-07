import {
  mapBufferLinesToHead,
  splitBlameLines,
  UNCOMMITTED_LINE
} from '../../blame/blame-line-mapping'

export type DiffCursorPosition = { lineNumber: number; column: number }

/** The diff cursor with the text of its side and of the modified side, to carry it into the file. */
export type DiffCursor = DiffCursorPosition & { sideText: string; modifiedText: string }

// Monaco's CursorChangeReason.ContentFlush: a new model was set, not the user moving.
const CONTENT_FLUSH_REASON = 1

type DiffCursorEditor = {
  getPosition: () => DiffCursorPosition | null
  getModel?: () => { getValue: () => string } | null
  onDidFocusEditorText?: (listener: () => void) => unknown
  onDidChangeCursorPosition?: (listener: (event: { reason: number }) => void) => unknown
}

/** A registered diff editor; a change-marker target lacks the editors, so each is optional. */
export type DiffCursorTarget = {
  getOriginalEditor?: () => DiffCursorEditor
  getModifiedEditor?: () => DiffCursorEditor
}

/** Line `line` of `fromText` in `toText`; a line `toText` lacks keeps its distance from the shared line above. */
export function mapLineBetweenTexts(fromText: string, toText: string, line: number): number {
  if (fromText === toText) {
    return line
  }
  const toLineCount = splitBlameLines(toText).length
  const mapping = mapBufferLinesToHead(splitBlameLines(toText), splitBlameLines(fromText))
  if (!mapping || mapping.length === 0) {
    return Math.min(line, toLineCount)
  }
  const index = Math.min(Math.max(line, 1), mapping.length) - 1
  if (mapping[index] !== UNCOMMITTED_LINE) {
    return mapping[index] + 1
  }
  let above = index - 1
  while (above >= 0 && mapping[above] === UNCOMMITTED_LINE) {
    above--
  }
  let below = index + 1
  while (below < mapping.length && mapping[below] === UNCOMMITTED_LINE) {
    below++
  }
  const guess = above >= 0 ? mapping[above] + 1 + (index - above) : index + 1
  const limit = below < mapping.length ? mapping[below] + 1 : toLineCount
  return Math.max(1, Math.min(guess, limit))
}

// Why: the header button takes focus on click, so the side the cursor last moved in is remembered.
const originalSideActive = new WeakMap<object, boolean>()

/** Starts remembering which side of the diff holds the cursor; Monaco drops the listeners on dispose. */
export function trackDiffCursorSide(target: DiffCursorTarget): void {
  const original = target.getOriginalEditor?.()
  const modified = target.getModifiedEditor?.()
  if (!original || !modified || originalSideActive.has(target)) {
    return
  }
  originalSideActive.set(target, false)
  original.onDidFocusEditorText?.(() => originalSideActive.set(target, true))
  modified.onDidFocusEditorText?.(() => originalSideActive.set(target, false))
  original.onDidChangeCursorPosition?.((event) =>
    originalSideActive.set(target, event.reason !== CONTENT_FLUSH_REASON)
  )
  modified.onDidChangeCursorPosition?.(() => originalSideActive.set(target, false))
}

export function readDiffCursor(target: DiffCursorTarget): DiffCursor | null {
  const modified = target.getModifiedEditor?.()
  const side = originalSideActive.get(target) ? target.getOriginalEditor?.() : modified
  const position = side?.getPosition()
  const sideText = side?.getModel?.()?.getValue()
  const modifiedText = modified?.getModel?.()?.getValue()
  if (!position || sideText === undefined || modifiedText === undefined) {
    return null
  }
  return { lineNumber: position.lineNumber, column: position.column, sideText, modifiedText }
}
