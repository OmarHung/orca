import { mergeForkCatalogRequests } from '../../shared/i18n/fork-catalog-overlay'

type CatalogModule = { default: Record<string, unknown> }
type CatalogLoader = () => Promise<CatalogModule>

// Overlays sit outside locales/, so the main build ships them whole rather than subset.
const OVERLAY_LOADERS = new Map<string, CatalogLoader>(
  Object.entries({
    de: () => import('../../renderer/src/fork-overlay/i18n/locales/de.json'),
    es: () => import('../../renderer/src/fork-overlay/i18n/locales/es.json'),
    fr: () => import('../../renderer/src/fork-overlay/i18n/locales/fr.json'),
    ja: () => import('../../renderer/src/fork-overlay/i18n/locales/ja.json'),
    ko: () => import('../../renderer/src/fork-overlay/i18n/locales/ko.json'),
    pt: () => import('../../renderer/src/fork-overlay/i18n/locales/pt.json'),
    ru: () => import('../../renderer/src/fork-overlay/i18n/locales/ru.json'),
    tr: () => import('../../renderer/src/fork-overlay/i18n/locales/tr.json'),
    zh: () => import('../../renderer/src/fork-overlay/i18n/locales/zh.json'),
    'zh-Hant': () => import('../../renderer/src/fork-overlay/i18n/locales/zh-Hant.json')
  })
)

/** Wraps each locale loader so it resolves to the upstream catalog merged with its fork overlay. */
export function withForkLocaleLoaders(
  loaders: Record<string, CatalogLoader>
): Record<string, CatalogLoader> {
  return Object.fromEntries(
    Object.entries(loaders).map(([language, load]) => {
      const loadOverlay = OVERLAY_LOADERS.get(language)
      if (!loadOverlay) {
        return [language, load]
      }
      const merged: CatalogLoader = async () => ({
        default: await mergeForkCatalogRequests(
          load().then((mod) => mod.default),
          loadOverlay().then((mod) => mod.default)
        )
      })
      return [language, merged]
    })
  )
}
