// Pure pieces of the Simplified → Traditional (Taiwan) catalog conversion, kept apart from the
// OpenCC download so they can be tested without it.

/**
 * Applies the term corrections OpenCC's Taiwan phrase table does not make, in order.
 * @param {string} text
 * @param {{ from: string, to: string }[]} overrides `from` is a regular-expression source.
 * @returns {string}
 */
export function applyTermOverrides(text, overrides) {
  return overrides.reduce(
    (current, override) => current.replace(new RegExp(override.from, 'g'), override.to),
    text
  )
}

/**
 * Converts every string in a nested catalog, keeping its keys and shape.
 * @param {unknown} value
 * @param {(text: string) => string} convert
 * @returns {unknown}
 */
export function convertCatalog(value, convert) {
  if (typeof value === 'string') {
    return convert(value)
  }
  if (Array.isArray(value)) {
    return value.map((item) => convertCatalog(item, convert))
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, convertCatalog(item, convert)])
    )
  }
  return value
}

/**
 * Drops every entry `upstream` already has, so the result holds only keys it lacks.
 * @param {Record<string, unknown>} catalog
 * @param {Record<string, unknown>} upstream
 * @returns {Record<string, unknown>}
 */
export function omitCatalogEntries(catalog, upstream) {
  const isNested = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
  const kept = Object.entries(catalog).flatMap(([key, value]) => {
    if (!Object.hasOwn(upstream, key)) {
      return [[key, value]]
    }
    if (!isNested(value) || !isNested(upstream[key])) {
      return []
    }
    const rest = omitCatalogEntries(value, upstream[key])
    return Object.keys(rest).length > 0 ? [[key, rest]] : []
  })
  return Object.fromEntries(kept)
}

/** Same layout as the other catalogs (two-space JSON with a trailing newline). */
export function formatCatalog(catalog) {
  return `${JSON.stringify(catalog, null, 2)}\n`
}
