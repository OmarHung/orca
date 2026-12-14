import type { KeybindingActionId, KeybindingDefinition } from './types'
import { platformBindings } from './definitions-support'

const keywords = (...words: string[]): string[] => ['shortcut', 'editor', 'jetbrains', ...words]

/**
 * JetBrains-style code navigation (fork). Editor-scoped: while a code editor has focus these win
 * over same-chord app actions (Mod+B sidebar, Mod+Shift+B browser tab), which main lets through.
 */
export const KEYBINDING_DEFINITION_CODE_NAVIGATION: readonly KeybindingDefinition[] = [
  {
    id: 'editor.goToDeclaration',
    title: 'Go to Declaration',
    group: 'Editors',
    scope: 'editor',
    searchKeywords: keywords('definition', 'declaration', 'navigate'),
    defaultBindings: platformBindings(['Mod+B'])
  },
  {
    id: 'editor.goToImplementation',
    title: 'Go to Implementation',
    group: 'Editors',
    scope: 'editor',
    searchKeywords: keywords('implementation', 'navigate'),
    defaultBindings: platformBindings(['Mod+Alt+B'])
  },
  {
    id: 'editor.goToTypeDeclaration',
    title: 'Go to Type Declaration',
    group: 'Editors',
    scope: 'editor',
    searchKeywords: keywords('type', 'definition', 'declaration', 'navigate'),
    defaultBindings: platformBindings(['Mod+Shift+B'])
  },
  {
    id: 'editor.findUsages',
    title: 'Find Usages',
    group: 'Editors',
    scope: 'editor',
    searchKeywords: keywords('usages', 'references', 'find'),
    defaultBindings: platformBindings(['Alt+F7'])
  },
  {
    id: 'editor.quickDocumentation',
    title: 'Quick Documentation',
    group: 'Editors',
    scope: 'editor',
    searchKeywords: keywords('documentation', 'hover', 'docs'),
    // Why macOS only: JetBrains' Ctrl+Q elsewhere is the native Quit accelerator.
    defaultBindings: { darwin: ['F1'], linux: [], win32: [] },
    allowBareKeybindings: true
  }
]

// Why: upstream defines Navigate Back/Forward; editor tabs still step the fork's location history.
export const CODE_NAVIGATION_KEYBINDING_ACTION_IDS: readonly KeybindingActionId[] = [
  ...KEYBINDING_DEFINITION_CODE_NAVIGATION.map((definition) => definition.id),
  'editor.navigateBack',
  'editor.navigateForward'
]
