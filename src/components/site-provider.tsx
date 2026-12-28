import { createContext, useContext } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { formatPrice } from '#/lib/format'
import { activeLokasi } from '#/lib/select'
import { themeVars } from '#/lib/theme'
import type { ReactNode } from 'react'
import type { Locale } from '#/lib/i18n/locale'
import type { Catalog } from '#/lib/schema'

type SiteSettings = Partial<{
  brand: string
  bahasa: Locale
  mata_uang: string
  warna_utama: string
  warna_aksen: string
  judul_kontak: string
  teks_kontak: string
}>

type SiteValue = {
  locale: Locale
  localeParam: Locale | undefined
  currency: string
  price: (value: number) => string
  hasRooms: boolean
  lokasiCount: number
}

type SiteContextValue = SiteValue & { settings: SiteSettings }

export const EMPTY_CATALOG: Catalog = {
  config: { brand: 'Kozy', tagline: '', wa_default: '', alamat_kantor: '' },
  lokasi: [],
  kamar: [],
  source: 'seed',
  fetchedAt: '',
  skipped: [],
}

const SiteContext = createContext<SiteContextValue | null>(null)

const defaultSite: SiteValue = {
  locale: 'id',
  localeParam: undefined,
  currency: 'IDR',
  price: (value) => formatPrice(value, 'id', 'IDR'),
  hasRooms: false,
  lokasiCount: 0,
}

export function siteSettings(config: SiteSettings | undefined): SiteSettings {
  return config ?? {}
}

export function mainLocale(settings: SiteSettings): Locale {
  return settings.bahasa === 'en' ? 'en' : 'id'
}

function currencyOf(settings: SiteSettings): string {
  return settings.mata_uang?.trim().toUpperCase() || 'IDR'
}

function styleFor(catalog: Catalog): string {
  const settings = siteSettings(catalog.config)
  const vars = themeVars(settings.warna_utama, settings.warna_aksen)
  const entries = Object.entries(vars)
  if (entries.length === 0) return ''
  return `:root{${entries.map(([key, value]) => `${key}:${value}`).join(';')}}`
}

export function SiteProvider({
  catalog,
  locale,
  children,
}: {
  catalog: Catalog
  locale: Locale
  children: ReactNode
}) {
  const settings = siteSettings(catalog.config)
  const main = mainLocale(settings)
  const currency = currencyOf(settings)
  const lokasi = activeLokasi(catalog)
  const value: SiteContextValue = {
    locale,
    localeParam: locale === main ? undefined : locale,
    currency,
    price: (amount) => formatPrice(amount, locale, currency),
    hasRooms: lokasi.some((item) => item.kamarTotal > 0),
    lokasiCount: lokasi.length,
    settings,
  }
  const css = styleFor(catalog)

  return (
    <SiteContext.Provider value={value}>
      {css ? <style>{css}</style> : null}
      {children}
    </SiteContext.Provider>
  )
}

export function useSite(): SiteValue {
  return useContext(SiteContext) ?? defaultSite
}

export function useSiteSettings(): SiteSettings {
  return useContext(SiteContext)?.settings ?? {}
}

function isLocale(value: unknown): value is Locale {
  return value === 'id' || value === 'en'
}

/** Language for the document shell and the router's global not-found, where
 *  the page provider is not necessarily an ancestor. */
export function useDocumentLocale(): Locale {
  const context = useContext(SiteContext)
  const matches = useRouterState({ select: (state) => state.matches })
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  if (context) return context.locale

  const leaf = matches[matches.length - 1]
  const loaderData = leaf.loaderData
  if (
    loaderData &&
    typeof loaderData === 'object' &&
    'locale' in loaderData &&
    isLocale(loaderData.locale)
  )
    return loaderData.locale

  const params = leaf.params
  if ('locale' in params && isLocale(params.locale)) return params.locale
  return pathname.split('/')[1] === 'en' ? 'en' : 'id'
}
