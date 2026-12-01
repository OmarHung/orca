import { TerminalImagePreviewDialog } from '../components/terminal-pane/TerminalImagePreviewDialog'
import { ModalBoundary } from './root-surfaces/app-root-surface-boundaries'
import { useAppStore } from '../store'
import { RevisionComparePicker } from '../components/editor/revision-compare/RevisionComparePicker'
import { DockerExportDialogHost } from '../components/run/DockerExportDialog'
import { DotnetPublishDialogHost } from '../components/run/DotnetPublishDialog'
import { SshVpnStartConfirmHost } from '../components/ssh-vpn/SshVpnStartConfirmHost'
import { ForkUpdateChangelogHost } from '../components/fork-update-changelog/ForkUpdateChangelogHost'

/** Fork-only dialogs and hosts, mounted from App.tsx with one line (AppRootSurfaces sits at the max-lines limit). */
export function ForkRootSurfaces(): React.JSX.Element {
  const activeModal = useAppStore((s) => s.activeModal)
  return (
    <ModalBoundary boundaryId="modal.fork-root-surfaces" resetKey={activeModal}>
      <RevisionComparePicker />
      <DotnetPublishDialogHost />
      <DockerExportDialogHost />
      <SshVpnStartConfirmHost />
      <ForkUpdateChangelogHost />
      <TerminalImagePreviewDialog />
    </ModalBoundary>
  )
}
