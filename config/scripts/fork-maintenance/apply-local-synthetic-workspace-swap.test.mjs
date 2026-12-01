import { describe, expect, it } from 'vitest'
import { applySwap } from './apply-local-synthetic-workspace-swap.mjs'

const floatingImport =
  "import { FLOATING_TERMINAL_WORKTREE_ID } from '../shared/workspace/identity/floating-workspace-id'"
const syntheticImport =
  "import { isLocalSyntheticWorkspaceId } from '../shared/local-synthetic-workspace'"
const sibling = "import { other } from '../shared/other'"

const generic = {
  file: 'src/app/check.ts',
  generic: true,
  rules: [
    () => ({
      kind: 'replace',
      from: `${floatingImport}\n`,
      to: ''
    }),
    () => ({ kind: 'insertLine', after: 'shared/other', line: syntheticImport })
  ]
}

describe('applySwap', () => {
  it('rewrites comparisons and set seeds and fixes the imports', () => {
    const input = [
      floatingImport,
      sibling,
      'if (!id || id === FLOATING_TERMINAL_WORKTREE_ID) {}',
      'return session.worktreeId !== FLOATING_TERMINAL_WORKTREE_ID',
      'validIds.add(FLOATING_TERMINAL_WORKTREE_ID)'
    ].join('\n')

    const { text, problems } = applySwap(input, generic)

    expect(problems).toEqual([])
    expect(text).toBe(
      [
        sibling,
        syntheticImport,
        'if (!id || isLocalSyntheticWorkspaceId(id)) {}',
        'return !isLocalSyntheticWorkspaceId(session.worktreeId)',
        'addLocalSyntheticWorkspaceIds(validIds)'
      ].join('\n')
    )
  })

  it('is idempotent', () => {
    const input = `${floatingImport}\n${sibling}\nreturn id === FLOATING_TERMINAL_WORKTREE_ID\n`
    const once = applySwap(input, generic).text
    expect(applySwap(once, generic)).toEqual({ text: once, problems: [] })
  })

  it('applies an explicit replacement once and reports a drifted site', () => {
    const target = {
      file: 'src/app/check.ts',
      rules: [() => ({ kind: 'replace', from: 'seed(FLOATING)', to: 'seed()\nsynthetic()' })]
    }
    const once = applySwap('a\nseed(FLOATING)\n', target)
    expect(once.text).toBe('a\nseed()\nsynthetic()\n')
    expect(applySwap(once.text, target).text).toBe(once.text)
    expect(applySwap('nothing here', target).problems).toHaveLength(1)
  })

  it('flags a generic file whose raw constant survives in an unmatched shape', () => {
    const { problems } = applySwap('foo(FLOATING_TERMINAL_WORKTREE_ID)\n', generic)
    expect(problems.some((problem) => problem.startsWith('raw constant remains'))).toBe(true)
  })
})
