import { useCallback } from 'react'
import { appStoreActions } from '@/store/actions'
import { useAppStoreFields } from '@/store/use-app-store-keys'
import { getFileExplorerLocateTarget } from './file-explorer-locate-target'

const LOCATE_TARGET_FIELDS = [
  'activeFileId',
  'activeTabType',
  'activeWorktreeId',
  'groupsByWorktree',
  'openFiles',
  'unifiedTabsByWorktree'
] as const

/** Locate Active File: selects the file shown in the main area in this workspace's tree. */
export function useFileExplorerLocateActiveFile(
  worktreePath: string,
  workspaceId: string | null | undefined
): { canLocate: boolean; locate: () => void } {
  const targetPath = useAppStoreFields(LOCATE_TARGET_FIELDS, (state) =>
    getFileExplorerLocateTarget(state, worktreePath)
  )
  const locate = useCallback(() => {
    if (workspaceId && targetPath) {
      appStoreActions.revealInExplorer(workspaceId, targetPath)
    }
  }, [workspaceId, targetPath])
  return { canLocate: targetPath !== null, locate }
}
