import type { Repo } from '../../../../shared/repository/repo-types'
import { isRepoInitialTab } from '../../../../shared/repo-initial-tab'

/** An optional repo field's update: `null` clears it, undefined leaves it untouched. */
export function applyNullableRepoField<K extends 'browserProfileId' | 'claudeAccountId'>(
  repo: Repo,
  field: K,
  value: Repo[K] | null | undefined
): Repo {
  if (value === undefined) {
    return repo
  }
  if (value === null) {
    const next = { ...repo }
    delete next[field]
    return next
  }
  return { ...repo, [field]: value }
}

/** Drops an `initialTab` update that is not a known tab so a bad value never reaches the repo row. */
export function dropInvalidInitialTab(updates: { initialTab?: unknown }): void {
  if ('initialTab' in updates && !isRepoInitialTab(updates.initialTab)) {
    delete updates.initialTab
  }
}

/** A host from before per-repo Claude accounts drops the field and still answers with its row. */
export function isClaudeAccountUpdateDropped(
  updates: { claudeAccountId?: string | null },
  updatedRepo: Repo | undefined
): boolean {
  return (
    updates.claudeAccountId !== undefined &&
    (updatedRepo?.claudeAccountId ?? null) !== updates.claudeAccountId
  )
}

export function applyClaudeAccountUpdate(repo: Repo, value: string | null | undefined): Repo {
  return applyNullableRepoField(repo, 'claudeAccountId', value)
}
