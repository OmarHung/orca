import { buildPtyHostEnv as buildUpstreamPtyHostEnv } from './assembly'
import { applyDotnetContainerLauncherEnv } from './dotnet-container-env'

/**
 * Fork: upstream's host env, then the .NET container launcher first on PATH when the setting is on.
 * Runs after upstream's PATH prepends so the launcher still leads.
 */
export function buildPtyHostEnv(
  ...args: Parameters<typeof buildUpstreamPtyHostEnv>
): ReturnType<typeof buildUpstreamPtyHostEnv> {
  const env = buildUpstreamPtyHostEnv(...args)
  applyDotnetContainerLauncherEnv(env, args[2])
  return env
}
