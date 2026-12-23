import type { Repo } from '../../../../shared/repository/repo-types'
import type { RepoHostTarget } from '../../../../shared/repository/repo-host-identity'
import { getRepoExecutionHostId } from '../../../../shared/execution-host/execution-host'
import { REPO_CATALOG_DOMAINS } from '../../profile-save-domains'
import { findRepoRowForHostScopedWrite } from '../../tracking-repos/repo-update-operations'
import { bumpLocalWorktreeScanGeneration } from '../../../workspaces/catalog/local-worktree-scan-generation'
import { scheduleSave } from '../profile-writing/write-scheduling'
import {
  hydrateRepo,
  repoLifecycleOperationsContext,
  syncProjectHostSetupCompatibilityState,
  type RepoLifecycleOwner
} from './repo-lifecycle-delegates'

/** Points the project at its folder's new location; callers validate the path and re-key worktree ids. */
export function relocateRepoRow(
  owner: RepoLifecycleOwner,
  target: RepoHostTarget,
  path: string
): Repo | null {
  const context = owner[repoLifecycleOperationsContext]
  const repo = findRepoRowForHostScopedWrite(
    context.runtime.state.repos,
    target.id,
    getRepoExecutionHostId(target)
  )
  if (!repo) {
    return null
  }
  repo.path = path
  // A folder project's proven Git root named the old location.
  delete repo.folderUpgradeGitRootPath
  bumpLocalWorktreeScanGeneration(repo.id)
  syncProjectHostSetupCompatibilityState(owner)
  scheduleSave(context.scheduling, REPO_CATALOG_DOMAINS)
  return hydrateRepo(owner, repo)
}
