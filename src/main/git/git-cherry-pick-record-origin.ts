/** This host's `gitCherryPickRecordOrigin`; until a runtime installs it, argv passes through. */
let readRecordOrigin: (() => boolean) | null = null

export function setGitCherryPickRecordOriginSource(read: (() => boolean) | null): void {
  readRecordOrigin = read
}

/**
 * Adds `-x` to upstream's `cherry-pick` argv (Git Graph) when this host's setting asks for it, as
 * the Git Log's own cherry-pick does. Any other argv passes through unchanged.
 */
export function withCherryPickRecordOrigin(args: string[]): string[] {
  const [command, ...rest] = args
  return command === 'cherry-pick' && readRecordOrigin?.() ? [command, '-x', ...rest] : args
}
