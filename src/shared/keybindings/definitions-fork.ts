import type { KeybindingActionId, KeybindingDefinition } from './types'
import { platformBindings } from './definitions-support'
import { KEYBINDING_DEFINITION_CODE_NAVIGATION } from './definitions-code-navigation'

const GIT_LOG_PANEL_TOGGLE: KeybindingDefinition = {
  id: 'bottomPanel.gitLog.toggle',
  title: 'Toggle Git Log Panel',
  group: 'Global',
  scope: 'global',
  searchKeywords: ['shortcut', 'bottom panel', 'git', 'log', 'history', 'commits'],
  defaultBindings: platformBindings(['Mod+Alt+G'])
}

// Why anchored: the palette and Shortcuts list follow definition order, and this row sits with the sidebar toggles.
const GIT_LOG_PANEL_TOGGLE_AFTER: KeybindingActionId = 'sidebar.ports.toggle'

/** core-1 with the fork's rows after their upstream neighbors; appended when a neighbor is gone. */
export function withForkCore1KeybindingDefinitions(
  core1: readonly KeybindingDefinition[]
): KeybindingDefinition[] {
  const anchorIndex = core1.findIndex((definition) => definition.id === GIT_LOG_PANEL_TOGGLE_AFTER)
  const insertAt = anchorIndex === -1 ? core1.length : anchorIndex + 1
  return [...core1.slice(0, insertAt), GIT_LOG_PANEL_TOGGLE, ...core1.slice(insertAt)]
}

/** Fork rows listed after core-4, ending the Global group as before. */
export const KEYBINDING_DEFINITION_FORK: readonly KeybindingDefinition[] = [
  {
    id: 'databasePage.toggle',
    title: 'Toggle Database Page',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'database', 'sql', 'postgres', 'datagrip', 'query'],
    defaultBindings: platformBindings(['Mod+Alt+D'])
  },
  ...KEYBINDING_DEFINITION_CODE_NAVIGATION
]
