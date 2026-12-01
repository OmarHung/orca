import type { AppState } from '@/store/types'
import { selectClaudeLaunchAccountId } from '@/lib/provider-accounts/claude-project-account-choices'
import { activeManagedSignInAccountId } from './native-chat-sign-in-account'

type SignInAccountInput = Parameters<typeof activeManagedSignInAccountId>[1] & {
  worktreeId: string | null
}

/** Fork: a local Claude chat signs in to its project's own account when the project pins one. */
export function selectNativeChatSignInAccountId(
  state: Pick<AppState, 'repos' | 'settings'>,
  input: SignInAccountInput
): string | null {
  return input.agent === 'claude' && input.account !== 'system' && input.target.kind === 'local'
    ? selectClaudeLaunchAccountId(state, input.worktreeId)
    : activeManagedSignInAccountId(state.settings, input)
}
