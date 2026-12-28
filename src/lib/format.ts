import type { Locale } from '#/lib/i18n/locale'

const formatters = new Map<string, Intl.NumberFormat>()

function normaliseCurrency(currency: string | undefined): string {
  const code = (currency ?? 'IDR').trim().toUpperCase()
  const supported = Intl.supportedValuesOf('currency')
  return supported.includes(code) ? code : 'IDR'
}

function formatterFor(locale: Locale, currency: string): Intl.NumberFormat {
  const code = normaliseCurrency(currency)
  const key = `${locale}:${code}`
  const cached = formatters.get(key)
  if (cached) return cached

  const create = (target: string) =>
    new Intl.NumberFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      style: 'currency',
      currency: target,
      maximumFractionDigits: 0,
    })

  try {
    const formatter = create(code)
    formatters.set(key, formatter)
    return formatter
  } catch {
    const fallback = create('IDR')
    formatters.set(key, fallback)
    return fallback
  }
}

export function formatPrice(
  value: number,
  locale: Locale = 'id',
  currency = 'IDR',
): string {
  if (!Number.isFinite(value) || value <= 0)
    return locale === 'id' ? 'Tanya kami' : 'Ask us'
  return formatterFor(locale, currency).format(value).replace(/\s/g, ' ')
}

/** Kept as a thin alias until task 3.1 removes the remaining callers. */
export function formatRupiah(value: number): string {
  return formatPrice(value, 'id', 'IDR')
}
