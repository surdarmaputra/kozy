import { formatPrice } from '#/lib/format'
import type { Locale } from '#/lib/i18n/locale'
import type { Kamar, Lokasi } from './schema'

type WaOptions = { locale?: Locale; currency?: string }

function waHref(number: string, message: string): string {
  const digits = number.trim()
  if (!digits) return ''
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

/** The whole funnel ends here: one tap, WhatsApp opens with the room already
 *  named so the visitor never has to describe what they are asking about. */
export function waLinkForRoom(
  lokasi: Lokasi,
  kamar: Kamar,
  fallbackNumber: string,
  options: WaOptions = {},
): string {
  const locale = options.locale ?? 'id'
  const currency = options.currency ?? 'IDR'
  const number = lokasi.nomor_wa || fallbackNumber
  if (!number.trim()) return ''

  const details = [
    kamar.harga_bulanan > 0
      ? `${formatPrice(kamar.harga_bulanan, locale, currency)} ${locale === 'id' ? 'per bulan' : 'per month'}`
      : '',
    kamar.luas_m2 > 0 ? `${kamar.luas_m2} m²` : '',
    kamar.lantai !== null && kamar.lantai > 0
      ? `${locale === 'id' ? 'lantai' : 'floor'} ${kamar.lantai}`
      : '',
  ].filter(Boolean)

  const opening =
    locale === 'id'
      ? `Halo, saya mau tanya kamar ${kamar.kode} di ${lokasi.nama}.`
      : `Hi, I would like to ask about room ${kamar.kode} at ${lokasi.nama}.`
  const closing =
    locale === 'id' ? 'Apakah masih tersedia?' : 'Is it still available?'

  const message = [
    opening,
    details.length > 0 ? `${details.join(', ')}.` : '',
    closing,
  ]
    .filter(Boolean)
    .join(' ')
  return waHref(number, message)
}

export function waLinkForLokasi(
  lokasi: Lokasi,
  fallbackNumber: string,
  options: WaOptions = {},
): string {
  const locale = options.locale ?? 'id'
  const number = lokasi.nomor_wa || fallbackNumber
  if (!number.trim()) return ''

  const message =
    locale === 'id'
      ? `Halo, saya mau tanya kamar mana saja yang tersedia di ${lokasi.nama}.`
      : `Hi, I would like to ask which rooms are available at ${lokasi.nama}.`
  return waHref(number, message)
}

export function waLinkForType(
  lokasi: Lokasi,
  tipe: { nama: string; hargaMin: number },
  fallbackNumber: string,
  options: WaOptions = {},
): string {
  const locale = options.locale ?? 'id'
  const currency = options.currency ?? 'IDR'
  const number = lokasi.nomor_wa || fallbackNumber
  if (!number.trim()) return ''

  const opening =
    locale === 'id'
      ? `Halo, saya mau tanya kamar tipe ${tipe.nama} di ${lokasi.nama}.`
      : `Hi, I would like to ask about the ${tipe.nama} room type at ${lokasi.nama}.`
  const price =
    tipe.hargaMin > 0
      ? locale === 'id'
        ? `Mulai ${formatPrice(tipe.hargaMin, locale, currency)} per bulan.`
        : `Starting from ${formatPrice(tipe.hargaMin, locale, currency)} per month.`
      : ''
  const closing =
    locale === 'id'
      ? 'Apakah masih ada yang tersedia?'
      : 'Are any still available?'

  return waHref(number, [opening, price, closing].filter(Boolean).join(' '))
}
