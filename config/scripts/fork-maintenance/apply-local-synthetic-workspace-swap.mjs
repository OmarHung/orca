// Re-applies the fork's "synthetic workspace" rewrite to upstream-owned files: checks against the
// floating terminal's id become isLocalSyntheticWorkspaceId(...) and id-set seeds become
// addLocalSyntheticWorkspaceIds(...) (helpers in src/shared/local-synthetic-workspace.ts).
// After a sync conflict in a target file, take upstream's version and rerun this script.
//   node apply-local-synthetic-workspace-swap.mjs          rewrite the files (idempotent)
//   node apply-local-synthetic-workspace-swap.mjs --check  exit 1 and list files still unrewritten
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const repoRoot = path.resolve(import.meta.dirname, '..', '..', '..')
const FLOATING_ID = 'FLOATING_TERMINAL_WORKTREE_ID'
const FLOATING_MODULE = 'src/shared/workspace/identity/floating-workspace-id'
const SYNTHETIC_MODULE = 'src/shared/local-synthetic-workspace'

function relativeImport(file, module) {
  const relative = path.posix.relative(path.posix.dirname(file), module)
  return relative.startsWith('.') ? relative : `./${relative}`
}

const importLine = (file, name, module) =>
  `import { ${name} } from '${relativeImport(file, module)}'`

// Why generic patterns: every plain comparison or id-set seed in a `generic` file is the same shape.
const GENERIC_PATTERNS = [
  [/([\w.]+) === FLOATING_TERMINAL_WORKTREE_ID/g, 'isLocalSyntheticWorkspaceId($1)'],
  [/([\w.]+) !== FLOATING_TERMINAL_WORKTREE_ID/g, '!isLocalSyntheticWorkspaceId($1)'],
  [/(\w+)\.add\(FLOATING_TERMINAL_WORKTREE_ID\)/g, 'addLocalSyntheticWorkspaceIds($1)']
]

// Rule builders. `swapImport` replaces the floating-id import in place; `dropImport` removes it;
// `addImport` inserts after the line mentioning `after` (first line when omitted).
const replace = (from, to) => () => ({ kind: 'replace', from, to })
const dropImport = () => (file) => ({
  kind: 'replace',
  from: `${importLine(file, FLOATING_ID, FLOATING_MODULE)}\n`,
  to: ''
})
const swapImport = (name) => (file) => ({
  kind: 'replace',
  from: importLine(file, FLOATING_ID, FLOATING_MODULE),
  to: importLine(file, name, SYNTHETIC_MODULE)
})
const addImport = (name, after) => (file) => ({
  kind: 'insertLine',
  after,
  line: importLine(file, name, SYNTHETIC_MODULE)
})

const IS = 'isLocalSyntheticWorkspaceId'
const ADD = 'addLocalSyntheticWorkspaceIds'
const ROOT = 'src/renderer/src'

// `generic: true` files also get GENERIC_PATTERNS and must end with no raw constant use.
export const TARGETS = [
  {
    file: `${ROOT}/components/terminal-pane/parking/output-watchers/terminal-parked-watcher-registry.ts`,
    rules: [
      dropImport(),
      addImport(ADD, 'terminal-scroll/terminal-scroll-intent-key-store'),
      replace(
        '// Why: the floating workspace is synthetic, so repo/folder surface lists never include it.',
        '// Why: synthetic workspaces have no repo/folder row, so surface lists never include them.'
      ),
      replace(
        '  return new Set([...workspaceIds, FLOATING_TERMINAL_WORKTREE_ID])',
        `  const liveIds = new Set(workspaceIds)\n  ${ADD}(liveIds)\n  return liveIds`
      )
    ]
  },
  {
    file: `${ROOT}/components/terminal-pane/pty-connection/pane-connection-context.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, 'host-state/terminal-pane-owner-context')]
  },
  {
    file: `${ROOT}/lib/browser/navigation/http-link-routing.ts`,
    rules: [
      (file) => ({
        kind: 'replace',
        from: `import { isFloatingWorkspaceId } from '${relativeImport(file, 'src/shared/workspace/identity/floating-workspace-worktree')}'`,
        to: importLine(file, IS, SYNTHETIC_MODULE)
      }),
      replace('!isFloatingWorkspaceId(worktreeId)', `!${IS}(worktreeId)`)
    ]
  },
  {
    file: `${ROOT}/lib/workspace/activation/worktree-activation-pty-inventory.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, "execution-host/execution-host'")]
  },
  {
    file: `${ROOT}/lib/workspace/creation/surface-policy/client-creation-action-policy.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, "protocol/protocol-version'")]
  },
  {
    file: `${ROOT}/lib/workspace/ownership/connection-owner-resolution.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, 'worktree-execution-host-resolution')]
  },
  {
    file: `${ROOT}/lib/workspace/ownership/resolved-worktree-execution-host.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, "workspace/identity/workspace-scope'")]
  },
  {
    // Not generic: this file keeps raw floating-id checks beside the new branch.
    file: `${ROOT}/lib/workspace/ownership/terminal-worktree-route.ts`,
    rules: [
      addImport(IS, "workspace/identity/workspace-scope'"),
      replace(
        "  if (\n    worktreeId === FLOATING_TERMINAL_WORKTREE_ID ||\n    parseWorkspaceKey(worktreeId)?.type === 'folder'",
        `  // Why: the fork's other synthetic workspaces (SSH page sessions) run in a local shell, never a runtime.\n  if (worktreeId !== FLOATING_TERMINAL_WORKTREE_ID && ${IS}(worktreeId)) {\n    return LOCAL_OR_SSH_TERMINAL_HOST\n  }\n  if (\n    worktreeId === FLOATING_TERMINAL_WORKTREE_ID ||\n    parseWorkspaceKey(worktreeId)?.type === 'folder'`
      )
    ]
  },
  {
    file: `${ROOT}/lib/workspace/ownership/workspace-terminal-host-authority.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, "workspace/identity/workspace-scope'")]
  },
  {
    // Not generic: the floating route above this branch keeps its raw id.
    file: `${ROOT}/lib/workspace/ownership/worktree-runtime-owner.ts`,
    rules: [
      addImport(IS),
      replace(
        '  const activeHostId = getActiveWorkspaceExecutionHostId(state, worktreeId)\n  if (activeHostId) {\n    return activeHostId',
        `  if (${IS}(worktreeId)) {\n    return 'local'\n  }\n  const activeHostId = getActiveWorkspaceExecutionHostId(state, worktreeId)\n  if (activeHostId) {\n    return activeHostId`
      )
    ]
  },
  {
    file: `${ROOT}/runtime/hosts/preflight/local-preflight-context.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, 'file-access/wsl-paths')]
  },
  {
    file: `${ROOT}/runtime/web-session-tabs-sync/identity/host-mirrored-worktree.ts`,
    generic: true,
    rules: [
      swapImport(IS),
      replace(
        '/** The floating terminal is local-only and never belongs to a host mirror. */',
        '/** Synthetic workspaces are local-only and never belong to a host mirror. */'
      )
    ]
  },
  {
    file: `${ROOT}/runtime/web-session-tabs-sync/snapshots/apply-snapshot.ts`,
    generic: true,
    rules: [
      dropImport(),
      addImport(IS, 'native-chat/local-sessions/local-structured-session-owner')
    ]
  },
  {
    file: `${ROOT}/runtime/web-session-tabs-sync/tracking/tracking-decisions.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, 'session-graph/runtime-session-contracts')]
  },
  {
    file: `${ROOT}/store/slices/browser/hydration/browser-hydration-actions.ts`,
    generic: true,
    rules: [dropImport(), addImport(ADD, 'cleanup/browser-webview-cleanup')]
  },
  {
    file: `${ROOT}/store/slices/tabs/tabs-session-actions.ts`,
    generic: true,
    rules: [dropImport(), addImport(ADD, "workspace/identity/workspace-scope'")]
  },
  {
    file: `${ROOT}/store/slices/worktrees/listing/hydrated-worktree-purge.ts`,
    rules: [
      dropImport(),
      addImport(ADD, "workspace/identity/workspace-scope'"),
      replace(
        '  const validIds = new Set<string>([FLOATING_TERMINAL_WORKTREE_ID])',
        `  const validIds = new Set<string>()\n  // Synthetic workspaces are persisted renderer state, not repo worktrees an authoritative scan returns.\n  ${ADD}(validIds)`
      )
    ]
  },
  {
    file: `${ROOT}/store/slices/worktrees/session/worktree-slice-lookups.ts`,
    generic: true,
    rules: [dropImport(), addImport(IS, 'terminals/pty/terminal-activation-spawn-suppression')]
  },
  {
    file: `${ROOT}/store/terminals/hydration/workspace-terminal-hydration.ts`,
    generic: true,
    rules: [
      swapImport(ADD),
      replace(
        '// Floating Workspace uses session hydration despite being repo-less so daemon PTYs survive restart.',
        '// Synthetic workspaces (floating, SSH sessions) use session hydration despite being repo-less so daemon PTYs survive restart.'
      )
    ]
  },
  {
    file: 'src/shared/agent-launch/contracts/workspace-launch-kind.ts',
    generic: true,
    rules: [dropImport(), addImport(IS, "workspace/identity/workspace-scope'")]
  }
]

function countOf(text, needle) {
  return needle === '' ? 0 : text.split(needle).length - 1
}

function applyRule(text, rule) {
  if (rule.kind === 'replace') {
    const applied = rule.to === '' ? !text.includes(rule.from) : text.includes(rule.to)
    if (applied) {
      return { text, state: 'applied' }
    }
    if (countOf(text, rule.from) !== 1) {
      return { text, state: 'missing' }
    }
    return { text: text.replace(rule.from, () => rule.to), state: 'rewritten' }
  }
  const lines = text.split('\n')
  if (lines.includes(rule.line)) {
    return { text, state: 'applied' }
  }
  if (rule.after === undefined) {
    return { text: [rule.line, ...lines].join('\n'), state: 'rewritten' }
  }
  const index = lines.flatMap((line, i) => (line.includes(rule.after) ? [i] : []))
  if (index.length !== 1) {
    return { text, state: 'missing' }
  }
  lines.splice(index[0] + 1, 0, rule.line)
  return { text: lines.join('\n'), state: 'rewritten' }
}

/** Rewrites one file's text; `problems` lists what could not be applied or is still raw. */
export function applySwap(original, target) {
  let text = target.generic
    ? GENERIC_PATTERNS.reduce((acc, [pattern, to]) => acc.replace(pattern, to), original)
    : original
  const problems = []
  for (const build of target.rules) {
    const rule = build(target.file)
    const result = applyRule(text, rule)
    text = result.text
    if (result.state === 'missing') {
      problems.push(
        rule.kind === 'replace'
          ? `no unique match for: ${rule.from.split('\n')[0].trim()}`
          : `no unique anchor line containing: ${rule.after}`
      )
    }
  }
  if (target.generic) {
    const stillRaw = text
      .split('\n')
      .filter((line) => /\bFLOATING_TERMINAL_WORKTREE_ID\b/.test(line))
    problems.push(...stillRaw.map((line) => `raw constant remains: ${line.trim()}`))
  }
  return { text, problems }
}

function run(check) {
  const unresolved = []
  for (const target of TARGETS) {
    const absolute = path.join(repoRoot, target.file)
    if (!existsSync(absolute)) {
      unresolved.push(`${target.file}\n    file no longer exists (moved upstream?); update TARGETS`)
      continue
    }
    const original = readFileSync(absolute, 'utf8')
    const { text, problems } = applySwap(original, target)
    if (check) {
      if (text !== original || problems.length > 0) {
        const notes = text !== original ? ['rewrite missing; run the script without --check'] : []
        unresolved.push(`${target.file}\n    ${[...notes, ...problems].join('\n    ')}`)
      }
      continue
    }
    if (text !== original) {
      writeFileSync(absolute, text)
      console.log(`rewrote ${target.file}`)
    }
    if (problems.length > 0) {
      unresolved.push(`${target.file}\n    ${problems.join('\n    ')}`)
    }
  }
  if (unresolved.length > 0) {
    console.error(`Synthetic-workspace swap needs attention:\n  ${unresolved.join('\n  ')}`)
    process.exit(1)
  }
  console.log(check ? 'All target files carry the swap.' : 'Swap applied; files are up to date.')
}

if (process.argv[1] === import.meta.filename) {
  run(process.argv.includes('--check'))
}
