import deOverlayUrl from '../fork-overlay/i18n/locales/de.json?url'
import esOverlayUrl from '../fork-overlay/i18n/locales/es.json?url'
import frOverlayUrl from '../fork-overlay/i18n/locales/fr.json?url'
import jaOverlayUrl from '../fork-overlay/i18n/locales/ja.json?url'
import koOverlayUrl from '../fork-overlay/i18n/locales/ko.json?url'
import ptOverlayUrl from '../fork-overlay/i18n/locales/pt.json?url'
import ruOverlayUrl from '../fork-overlay/i18n/locales/ru.json?url'
import trOverlayUrl from '../fork-overlay/i18n/locales/tr.json?url'
import zhHantOverlayUrl from '../fork-overlay/i18n/locales/zh-Hant.json?url'
import zhOverlayUrl from '../fork-overlay/i18n/locales/zh.json?url'
import runtimeEnglishOverlay from '../fork-overlay/i18n/en-runtime-required.json'
import {
  mergeForkCatalog,
  mergeForkCatalogRequests
} from '../../../shared/i18n/fork-catalog-overlay'

type Catalog = Record<string, unknown>

// Builds inline the tiny overlays as data: URLs, which fetch reads like any catalog URL.
const OVERLAY_URLS = new Map<string, string>(
  Object.entries({
    de: deOverlayUrl,
    es: esOverlayUrl,
    fr: frOverlayUrl,
    ja: jaOverlayUrl,
    ko: koOverlayUrl,
    pt: ptOverlayUrl,
    ru: ruOverlayUrl,
    tr: trOverlayUrl,
    zh: zhOverlayUrl,
    'zh-Hant': zhHantOverlayUrl
  })
)

/** Fetches `language`'s upstream catalog and its fork overlay together, merged. */
export function fetchWithForkOverlay(
  language: string,
  url: string,
  fetchCatalog: (url: string) => Promise<Catalog>
): Promise<Catalog> {
  const overlayUrl = OVERLAY_URLS.get(language)
  const upstream = fetchCatalog(url)
  return overlayUrl ? mergeForkCatalogRequests(upstream, fetchCatalog(overlayUrl)) : upstream
}

/** Boot English plus the fork's entries a call-site fallback cannot rebuild (plurals, dynamic keys). */
export function withForkRuntimeEnglish(upstream: Catalog): Catalog {
  return mergeForkCatalog(upstream, runtimeEnglishOverlay)
}
