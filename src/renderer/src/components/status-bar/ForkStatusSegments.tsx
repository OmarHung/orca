import { GitLogStatusSegment } from '../bottom-panel/GitLogStatusSegment'
import { DebugStatusSegment } from '../debug/DebugStatusSegment'
import { RunStatusSegment } from '../run/RunStatusSegment'
import { GitBranchStatusSegment } from '../git-branch-status/GitBranchStatusSegment'

/** Fork-only status bar segments, kept together so StatusBarSurface needs one JSX line. */
export function ForkStatusSegments(): React.JSX.Element {
  return (
    <>
      <GitBranchStatusSegment />
      <GitLogStatusSegment />
      <RunStatusSegment />
      <DebugStatusSegment />
    </>
  )
}
