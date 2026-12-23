import { publishClaudeProjectAccount } from '../../claude-accounts/profiles/routing/claude-profile-installed-router'
import type { Repo } from '../../../shared/repository/repo-types'
import { isRepoInitialTab } from '../../../shared/repo-initial-tab'
import type { ForkRepoUpdateFields } from '../../persistence/tracking-repos/repo-nullable-field-clear'

export type Fields = ForkRepoUpdateFields

/** Drops a malformed initial tab, as the handler does for its other enum fields. */
export function sanitize(updates: Fields): void {
  if ('initialTab' in updates && !isRepoInitialTab(updates.initialTab)) {
    delete updates.initialTab
  }
}

/** A project's new Claude account pin reaches its open terminals. */
export function publish(updates: Fields, updated: Repo): void {
  if ('claudeAccountId' in updates) {
    publishClaudeProjectAccount(updated)
  }
}
