/** Keybinding actions only this fork adds; KeybindingActionId unions them in. */
export type ForkKeybindingActionId =
  | 'bottomPanel.gitLog.toggle'
  | 'databasePage.toggle'
  | 'editor.goToDeclaration'
  | 'editor.goToImplementation'
  | 'editor.goToTypeDeclaration'
  | 'editor.findUsages'
  | 'editor.quickDocumentation'
  | 'editor.navigateBack'
  | 'editor.navigateForward'
