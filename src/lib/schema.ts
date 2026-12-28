import { z } from 'zod'
import { stripOptionalSuffix } from './csv.ts'

/** Sheet cells arrive as strings. These coercers keep a single sloppy cell
 *  ("Rp 950.000", "ya", "TRUE ") from invalidating an otherwise good row. */
const csvList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  )

const planMarkerAliases: Record<string, string> = {
  door: 'pintu',
  stairs: 'tangga',
  elevator: 'lift',
  hallway: 'lorong',
  corridor: 'lorong',
}

const selList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((token) => planMarkerAliases[token.toLowerCase()] ?? token),
  )

const boolish = z
  .string()
  .default('TRUE')
  .transform((value) => {
    const normalised = value.trim().toLowerCase()
    return !['false', '0', 'no', 'tidak', 'n', ''].includes(normalised)
  })

/** Accepts both Indonesian and English thousand/decimal separators:
 *  `1.250.000`, `1,250,000`, `1,250`, `1.250`, `1.250,50`, `1,250.50`. */
function parseNumber(value: string): number | null {
  const cleaned = value.replace(/[^0-9,.-]/g, '')
  if (!/\d/.test(cleaned)) return null
  const sign = cleaned.startsWith('-') ? -1 : 1
  const body = cleaned.replace(/-/g, '')
  const lastDot = body.lastIndexOf('.')
  const lastComma = body.lastIndexOf(',')
  const lastSep = Math.max(lastDot, lastComma)
  let decimalSep: '.' | ',' | null = null
  if (lastSep !== -1) {
    const tail = body.slice(lastSep + 1)
    const digitsAfter = /^\d+$/.test(tail) ? tail.length : 0
    const separator = body[lastSep] as '.' | ','
    const hasBoth = lastDot !== -1 && lastComma !== -1
    if (hasBoth) {
      if (digitsAfter !== 3) decimalSep = separator
    } else {
      const count = body.split(separator).length - 1
      if (count === 1 && digitsAfter !== 3) decimalSep = separator
    }
  }
  let normalised = ''
  for (const char of body) {
    if (char === '.' || char === ',') {
      if (char === decimalSep) normalised += '.'
    } else {
      normalised += char
    }
  }
  const parsed = Number((sign < 0 ? '-' : '') + normalised)
  return Number.isFinite(parsed) ? parsed : null
}

/** Coordinates use a dot as the decimal point always (`115.138` is 115.138),
 *  so they cannot go through the price parser where `.` before three digits
 *  reads as a thousands separator. */
function parseCoordinate(value: string): number | null {
  const cleaned = value.replace(/[^0-9,.-]/g, '')
  if (!/\d/.test(cleaned)) return null
  const sign = cleaned.startsWith('-') ? -1 : 1
  const body = cleaned.replace(/-/g, '')
  const normalised = body.includes('.')
    ? body.replace(/,/g, '')
    : body.replace(',', '.')
  const parsed = sign * Number(normalised)
  return Number.isFinite(parsed) ? parsed : null
}

const numeric = (fallback: number) =>
  z
    .string()
    .default('')
    .transform((value) => parseNumber(value) ?? fallback)

const coordinate = (fallback: number) =>
  z
    .string()
    .default('')
    .transform((value) => parseCoordinate(value) ?? fallback)

export const statusValues = ['kosong', 'dibooking', 'terisi'] as const
export type RoomStatus = (typeof statusValues)[number]

const statusAliases: Record<string, RoomStatus> = {
  kosong: 'kosong',
  dibooking: 'dibooking',
  terisi: 'terisi',
  available: 'kosong',
  booked: 'dibooking',
  occupied: 'terisi',
}

const status = z
  .string()
  .default('terisi')
  .transform((value) => statusAliases[value.trim().toLowerCase()] ?? 'terisi')

/** Free text, not an enum: the owner names their own room types in the Sheet
 *  ("Standard", "Deluxe AC", "Tipe A") and the site groups by whatever they
 *  typed, so a new type needs no deploy. */
const tipe = z
  .string()
  .default('Standard')
  .transform((value) => value.trim() || 'Standard')

/** Which way the top of a floor drawing points. Anything the owner mistypes
 *  collapses to '' (no compass) rather than dropping the row. */
export const arahValues = ['utara', 'selatan', 'timur', 'barat'] as const
export type Arah = (typeof arahValues)[number]

const arahAliases: Partial<Record<string, Arah>> = {
  utara: 'utara',
  selatan: 'selatan',
  timur: 'timur',
  barat: 'barat',
  north: 'utara',
  south: 'selatan',
  east: 'timur',
  west: 'barat',
}

const arah = z
  .string()
  .default('')
  .transform((value) => arahAliases[value.trim().toLowerCase()] ?? '')

/** English column/tab names are aliases for the Indonesian canonical record
 *  keys the schemas and `Catalog` use. */
export type SheetTab = 'config' | 'lokasi' | 'kamar' | 'denah'

const columnAliases: Record<SheetTab, Record<string, string>> = {
  config: {
    whatsapp: 'wa_default',
    office_address: 'alamat_kantor',
    main_language: 'bahasa',
    currency: 'mata_uang',
    main_color: 'warna_utama',
    accent_color: 'warna_aksen',
    headline: 'judul_utama',
    rooms_heading: 'judul_kamar',
    availability_heading: 'judul_ketersediaan',
    contact_heading: 'judul_kontak',
    contact_text: 'teks_kontak',
  },
  lokasi: {
    name: 'nama',
    address: 'alamat',
    description: 'deskripsi',
    facilities: 'fasilitas',
    whatsapp: 'nomor_wa',
    photo_urls: 'foto_urls',
    active: 'aktif',
  },
  kamar: {
    code: 'kode',
    location_slug: 'lokasi_slug',
    floor: 'lantai',
    size_m2: 'luas_m2',
    type: 'tipe',
    monthly_price: 'harga_bulanan',
    facilities: 'fasilitas',
    photo_urls: 'foto_urls',
    notes: 'catatan',
    active: 'aktif',
  },
  denah: {
    location_slug: 'lokasi_slug',
    floor: 'lantai',
    row: 'baris',
    cells: 'sel',
    direction: 'arah',
  },
}

export function canonicalColumn(tab: SheetTab, column: string): string {
  const clean = stripOptionalSuffix(column.trim().toLowerCase())
  if (!clean) return ''
  const aliases = columnAliases[tab]
  const suffixed = clean.match(/^(.*)_(id|en)$/)
  if (suffixed) {
    const base = aliases[suffixed[1]] ?? suffixed[1]
    return `${base}_${suffixed[2]}`
  }
  return aliases[clean] ?? clean
}

export function canonicalConfigKey(key: string): string {
  return canonicalColumn('config', key)
}

function canonicalRecord(
  tab: SheetTab,
  record: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [rawKey, value] of Object.entries(record)) {
    const key = canonicalColumn(tab, rawKey)
    if (!key) continue
    const normalised = stripOptionalSuffix(rawKey.trim().toLowerCase())
    const isCanonical = normalised === key
    if (!(key in out) || isCanonical) out[key] = value
  }
  return out
}

export function canonicalRecords(
  tab: SheetTab,
  records: Array<Record<string, string>>,
): Array<Record<string, string>> {
  return records.map((record) => {
    const out = canonicalRecord(tab, record)
    if (tab === 'config' && typeof out.key === 'string') {
      out.key = canonicalConfigKey(out.key)
    }
    return out
  })
}

export function normalizeBahasa(value: string): 'id' | 'en' {
  const normalised = value.trim().toLowerCase()
  return normalised === 'en' || normalised === 'english' ? 'en' : 'id'
}

export function isValidBahasa(value: string): boolean {
  return ['id', 'indonesia', 'en', 'english'].includes(
    value.trim().toLowerCase(),
  )
}

export function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value.trim())
}

const iso4217Codes = new Set([
  'AED',
  'AFN',
  'ALL',
  'AMD',
  'ANG',
  'AOA',
  'ARS',
  'AUD',
  'AWG',
  'AZN',
  'BAM',
  'BBD',
  'BDT',
  'BGN',
  'BHD',
  'BIF',
  'BMD',
  'BND',
  'BOB',
  'BOV',
  'BRL',
  'BSD',
  'BTN',
  'BWP',
  'BYN',
  'BZD',
  'CAD',
  'CDF',
  'CHE',
  'CHF',
  'CHW',
  'CLF',
  'CLP',
  'CNY',
  'COP',
  'COU',
  'CRC',
  'CUP',
  'CVE',
  'CZK',
  'DJF',
  'DKK',
  'DOP',
  'DZD',
  'EGP',
  'ERN',
  'ETB',
  'EUR',
  'FJD',
  'FKP',
  'GBP',
  'GEL',
  'GHS',
  'GIP',
  'GMD',
  'GNF',
  'GTQ',
  'GYD',
  'HKD',
  'HNL',
  'HTG',
  'HUF',
  'IDR',
  'ILS',
  'INR',
  'IQD',
  'IRR',
  'ISK',
  'JMD',
  'JOD',
  'JPY',
  'KES',
  'KGS',
  'KHR',
  'KMF',
  'KPW',
  'KRW',
  'KWD',
  'KYD',
  'KZT',
  'LAK',
  'LBP',
  'LKR',
  'LRD',
  'LSL',
  'LYD',
  'MAD',
  'MDL',
  'MGA',
  'MKD',
  'MMK',
  'MNT',
  'MOP',
  'MRU',
  'MUR',
  'MVR',
  'MWK',
  'MXN',
  'MXV',
  'MYR',
  'MZN',
  'NAD',
  'NGN',
  'NIO',
  'NOK',
  'NPR',
  'NZD',
  'OMR',
  'PAB',
  'PEN',
  'PGK',
  'PHP',
  'PKR',
  'PLN',
  'PYG',
  'QAR',
  'RON',
  'RSD',
  'RUB',
  'RWF',
  'SAR',
  'SBD',
  'SCR',
  'SDG',
  'SEK',
  'SGD',
  'SHP',
  'SLE',
  'SOS',
  'SRD',
  'SSP',
  'STN',
  'SVC',
  'SYP',
  'SZL',
  'THB',
  'TJS',
  'TMT',
  'TND',
  'TOP',
  'TRY',
  'TTD',
  'TWD',
  'TZS',
  'UAH',
  'UGX',
  'USD',
  'USN',
  'UYI',
  'UYU',
  'UYW',
  'UZS',
  'VED',
  'VES',
  'VND',
  'VUV',
  'WST',
  'XAF',
  'XAG',
  'XAU',
  'XBA',
  'XBB',
  'XBC',
  'XBD',
  'XCD',
  'XCG',
  'XDR',
  'XOF',
  'XPD',
  'XPF',
  'XPT',
  'XSU',
  'XTS',
  'XUA',
  'YER',
  'ZAR',
  'ZMW',
  'ZWG',
])

export function isValidIso4217(value: string): boolean {
  return iso4217Codes.has(value.trim().toUpperCase())
}

export const configRowSchema = z.object({
  key: z.string().min(1),
  value: z.string().default(''),
})

export const lokasiSchema = z.object({
  slug: z
    .string()
    .min(1)
    .transform((value) => value.trim().toLowerCase()),
  nama: z.string().min(1),
  alamat: z.string().default(''),
  gmaps_url: z.string().default(''),
  lat: coordinate(0),
  lng: coordinate(0),
  deskripsi: z.string().default(''),
  deskripsi_id: z.string().default(''),
  deskripsi_en: z.string().default(''),
  fasilitas: csvList,
  fasilitas_id: csvList,
  fasilitas_en: csvList,
  nomor_wa: z
    .string()
    .default('')
    .transform((value) => value.replace(/[^0-9]/g, '')),
  foto_urls: csvList,
  aktif: boolish,
})

export const kamarSchema = z.object({
  kode: z.string().min(1),
  lokasi_slug: z
    .string()
    .min(1)
    .transform((value) => value.trim().toLowerCase()),
  lantai: z
    .string()
    .default('')
    .transform((value) => parseNumber(value)),
  luas_m2: numeric(0),
  tipe,
  tipe_id: z.string().default(''),
  tipe_en: z.string().default(''),
  harga_bulanan: numeric(0),
  status,
  fasilitas: csvList,
  fasilitas_id: csvList,
  fasilitas_en: csvList,
  foto_urls: csvList,
  catatan: z.string().default(''),
  catatan_id: z.string().default(''),
  catatan_en: z.string().default(''),
  aktif: boolish,
})

/** One row of a floor drawing: the cells of `sel`, left to right. Optional tab,
 *  optional per floor; a floor with no row here renders as the plain listing. */
export const denahRowSchema = z.object({
  lokasi_slug: z
    .string()
    .min(1)
    .transform((value) => value.trim().toLowerCase()),
  lantai: numeric(1),
  baris: numeric(1),
  sel: selList,
  arah,
})

export type Lokasi = z.infer<typeof lokasiSchema>
export type Kamar = z.infer<typeof kamarSchema>
export type DenahRow = z.infer<typeof denahRowSchema>

export type SiteConfig = {
  brand: string
  tagline: string
  wa_default: string
  alamat_kantor: string
  bahasa?: 'id' | 'en'
  mata_uang?: string
  warna_utama?: string
  warna_aksen?: string
  judul_utama?: string
  judul_kamar?: string
  judul_ketersediaan?: string
  judul_kontak?: string
  teks_kontak?: string
  tagline_id?: string
  tagline_en?: string
  judul_utama_id?: string
  judul_utama_en?: string
  judul_kamar_id?: string
  judul_kamar_en?: string
  judul_ketersediaan_id?: string
  judul_ketersediaan_en?: string
  judul_kontak_id?: string
  judul_kontak_en?: string
  teks_kontak_id?: string
  teks_kontak_en?: string
}

export type Catalog = {
  config: SiteConfig
  lokasi: Array<Lokasi>
  kamar: Array<Kamar>
  /** Optional floor drawings. Absent on a last-good copy saved before the tab
   *  existed; empty when the Sheet has no `denah` tab or it is unreadable. Read
   *  it as `catalog.denah ?? []`. */
  denah?: Array<DenahRow>
  /** Where the render came from, surfaced on /purge so the client can tell
   *  "my edit is live" (`sheet`) from "the Sheet is unreachable and this is the
   *  last copy we read" (`cache`) or "no SHEET_ID, this is sample data" (`seed`). */
  source: 'sheet' | 'seed' | 'cache'
  fetchedAt: string
  skipped: Array<string>
}

/** Validates row by row and drops only the bad ones. A missing column or a
 *  half-typed row must never blank the page. */
export function parseRows<T>(
  schema: z.ZodType<T>,
  rows: Array<Record<string, string>>,
  label: string,
  skipped: Array<string>,
): Array<T> {
  const parsed: Array<T> = []
  rows.forEach((row, index) => {
    const result = schema.safeParse(row)
    if (result.success) {
      parsed.push(result.data)
      return
    }
    const reason = result.error.issues
      .map((issue) => issue.path.join('.') || 'row')
      .join(', ')
    skipped.push(`${label} row ${index + 2}: ${reason}`)
  })
  return parsed
}
