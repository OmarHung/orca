import type { BrowserWindow } from 'electron'
import type { UpdateStatus } from '../../shared/updater/update-status-types'
import { UpdaterSetup, type UpdaterSetupOptions } from '../updater/lifecycle/updater-setup'
import { initForkSourceUpdater } from './fork-source-update-controller'

/** The host updater; on a build made from this fork's source, the fork updater drives checks. */
export class ForkUpdaterSetup extends UpdaterSetup {
  /** An external driver owns update checks, so official release checks and nudges never run. */
  private releaseChecksSuppressed = false

  override setupAutoUpdater(mainWindow: BrowserWindow | null, opts?: UpdaterSetupOptions): void {
    initForkSourceUpdater(this)
    super.setupAutoUpdater(mainWindow, opts)
  }

  /** Stop official release checks and nudges; an external driver owns checks. */
  suppressReleaseChecks(): void {
    this.releaseChecksSuppressed = true
  }

  /** Publish a status produced by the external update driver. */
  publishExternalStatus(status: UpdateStatus): void {
    this.sendStatus(status, { force: true })
  }

  /** Install a local build (picked by the user without a manifest); false when the pick was
   *  cancelled, so the card still shows whatever it showed before. */
  async installLocalBuild(manifestPath?: string): Promise<boolean> {
    await this.checkForLocalBuildFromMenu(manifestPath)
    // Why auto-download: the user already chose to update and confirmed the build; the loopback
    // "download" is a local copy, so stopping at "available" would only add a pointless click.
    if (this.currentStatus.state === 'available' && this.activeUpdateSource === 'local') {
      this.downloadUpdate()
    }
    return this.hasActiveLocalBuild() || this.currentStatus.state === 'error'
  }

  /** A local build is available, downloading or waiting for restart. */
  hasActiveLocalBuild(): boolean {
    const { state } = this.currentStatus
    return (
      this.activeUpdateSource === 'local' &&
      (state === 'available' || state === 'downloading' || state === 'downloaded')
    )
  }

  protected override runBackgroundUpdateCheck(nudgeId?: string | null): boolean {
    return !this.releaseChecksSuppressed && super.runBackgroundUpdateCheck(nudgeId)
  }

  protected override checkForUpdateNudge(): Promise<void> {
    return this.releaseChecksSuppressed ? Promise.resolve() : super.checkForUpdateNudge()
  }
}
