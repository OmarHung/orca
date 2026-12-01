// Fork-only strings live in src/renderer/src/fork-overlay/i18n/ and merge over upstream catalogs at
// load time, so upstream catalogs stay byte-identical and rebases never conflict on them.
// Node scripts import this file directly, so it has no relative imports.

type Catalog = Record<string, unknown>

function isNestedCatalog(value: unknown): value is Catalog {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Fork entries win; objects on both sides merge key by key, so upstream siblings survive at every depth. */
export function mergeForkCatalog(upstream: Catalog, fork: Catalog): Catalog {
  const merged = Object.entries(upstream).map(([key, value]): [string, unknown] => {
    if (!Object.hasOwn(fork, key)) {
      return [key, value]
    }
    const forkValue = fork[key]
    return [
      key,
      isNestedCatalog(value) && isNestedCatalog(forkValue)
        ? mergeForkCatalog(value, forkValue)
        : forkValue
    ]
  })
  const forkOnly = Object.entries(fork).filter(([key]) => !Object.hasOwn(upstream, key))
  return Object.fromEntries([...merged, ...forkOnly])
}

export async function mergeForkCatalogRequests(
  upstream: Promise<Catalog>,
  fork: Promise<Catalog>
): Promise<Catalog> {
  const [upstreamCatalog, forkCatalog] = await Promise.all([upstream, fork])
  return mergeForkCatalog(upstreamCatalog, forkCatalog)
}
