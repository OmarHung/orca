// Fork-owned Monaco internals, kept out of env.d.ts. No top-level import: this file must stay a script so these are ambient declarations.

// Go to Definition/Type/Implementation/References and their Peek forms. Members are optional so a
// Monaco upgrade that renames them disables the hook instead of breaking navigation.
declare module 'monaco-editor/esm/vs/editor/contrib/gotoSymbol/browser/goToCommands.js' {
  export class SymbolNavigationAction {
    readonly desc?: { readonly id?: string }
    runEditorCommand?(
      this: SymbolNavigationAction,
      accessor: unknown,
      // oxlint-disable-next-line typescript/consistent-type-imports
      codeEditor: import('monaco-editor').editor.ICodeEditor,
      ...args: unknown[]
    ): Promise<unknown>
  }
  export class DefinitionAction extends SymbolNavigationAction {}
}

// Monaco's bundled TS (the repo's own `typescript` is the native port, without a JS API).
declare module 'monaco-editor/esm/vs/language/typescript/lib/typescriptServices.js' {
  export const typescript: {
    ScriptSnapshot: { fromString(text: string): unknown }
    createLanguageService(host: object): { getNavigationTree(fileName: string): unknown }
  }
}

// The JSON worker method outline tests drive in-process; upstream declares the class, this merges into it.
declare module 'monaco-editor/esm/vs/language/json/jsonWorker.js' {
  // oxlint-disable-next-line typescript/consistent-type-definitions -- only an interface merges into a class
  export interface JSONWorker {
    // oxlint-disable-next-line typescript/consistent-type-imports
    parseJSONDocument(uri: string): Promise<import('monaco-editor').json.JSONDocument | null>
  }
}
