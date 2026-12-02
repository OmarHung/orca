import { ipcMain } from 'electron'
import type { IpcHandleRegistrar } from '../ipc/lazy-ipc-handle-group'
import {
  findClaudePastedImage,
  parseClaudePastedImageLookupArgs
} from './claude-pasted-image-lookup'

/** Fork: lets the terminal preview the image behind Claude's `[Image #N]` chip. */
export function registerClaudePastedImageHandler(ipc: IpcHandleRegistrar = ipcMain): void {
  ipc.handle('nativeChat:findClaudePastedImage', (_event, args: unknown) => {
    const parsed = parseClaudePastedImageLookupArgs(args)
    return parsed
      ? findClaudePastedImage(parsed)
      : { status: 'unavailable', message: 'Invalid image lookup request.' }
  })
}
