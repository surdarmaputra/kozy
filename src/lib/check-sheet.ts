import { csvToRecords, parseCsv, stripOptionalSuffix } from './csv.ts'
import {
  canonicalColumn,
  canonicalRecords,
  configRowSchema,
  denahRowSchema,
  isHexColor,
  isValidBahasa,
  isValidIso4217,
  kamarSchema,
  lokasiSchema,
} from './schema.ts'
import type { ZodType } from 'zod'
import type { Locale } from './i18n/locale.ts'

export type SheetTabName = 'config' | 'lokasi' | 'kamar' | 'denah'

/** One fetched tab: the CSV body when Google answered, or why it did not. */
export type TabResult = { ok: true; csv: string } | { ok: false; error: string }

export type SheetTabs = Record<SheetTabName, TabResult>

export const problemCodes = [
  'tab_unreachable',
  'tab_html',
  'tab_missing',
  'missing_column',
  'optional_tab_missing',
  'required_cell',
  'duplicate_slug',
  'unknown_lokasi_slug',
  'wa_default_missing',
  'wa_default_empty',
  'wa_default_placeholder',
  'wa_default_country_code',
  'wa_default_length',
  'invalid_bahasa',
  'invalid_currency',
  'invalid_color',
] as const

export type SheetProblemCode = (typeof problemCodes)[number]

export type SheetProblem = {
  tab: string
  row?: number
  column?: string
  code: SheetProblemCode
  value?: string
}

export type SheetCheckResult = {
  errors: Array<SheetProblem>
  notes: Array<SheetProblem>
  counts: { lokasi: number; kamar: number; denah: number }
}

const REQUIRED_TABS = ['config', 'lokasi'] as const

/** Only the columns a template cannot work without. Everything else is
 *  optional; a missing kamar tab is a note, not an error. */
const REQUIRED_COLUMNS: Record<SheetTabName, ReadonlyArray<string>> = {
  config: ['key', 'value'],
  lokasi: ['slug', 'nama'],
  kamar: ['kode', 'lokasi_slug', 'status'],
  denah: [],
}

const PLACEHOLDER_WA = '6280000000000'
const HTML_ERROR = 'Google returned an HTML page instead of CSV'

type SheetLang = Locale

const TAB_NAMES: Record<SheetLang, Record<SheetTabName, string>> = {
  id: { config: 'config', lokasi: 'lokasi', kamar: 'kamar', denah: 'denah' },
  en: {
    config: 'config',
    lokasi: 'locations',
    kamar: 'rooms',
    denah: 'floor_plan',
  },
}

const COLUMN_NAMES: Record<
  SheetLang,
  Record<SheetTabName, Record<string, string>>
> = {
  id: {
    config: { key: 'key', value: 'value' },
    lokasi: {
      slug: 'slug',
      nama: 'nama',
      alamat: 'alamat',
      gmaps_url: 'gmaps_url',
      lat: 'lat',
      lng: 'lng',
      deskripsi: 'deskripsi',
      fasilitas: 'fasilitas',
      nomor_wa: 'nomor_wa',
      foto_urls: 'foto_urls',
      aktif: 'aktif',
    },
    kamar: {
      kode: 'kode',
      lokasi_slug: 'lokasi_slug',
      lantai: 'lantai',
      luas_m2: 'luas_m2',
      tipe: 'tipe',
      harga_bulanan: 'harga_bulanan',
      status: 'status',
      fasilitas: 'fasilitas',
      foto_urls: 'foto_urls',
      catatan: 'catatan',
      aktif: 'aktif',
    },
    denah: {
      lokasi_slug: 'lokasi_slug',
      lantai: 'lantai',
      baris: 'baris',
      sel: 'sel',
      arah: 'arah',
    },
  },
  en: {
    config: { key: 'key', value: 'value' },
    lokasi: {
      slug: 'slug',
      nama: 'name',
      alamat: 'address',
      gmaps_url: 'gmaps_url',
      lat: 'lat',
      lng: 'lng',
      deskripsi: 'description',
      fasilitas: 'facilities',
      nomor_wa: 'whatsapp',
      foto_urls: 'photo_urls',
      aktif: 'active',
    },
    kamar: {
      kode: 'code',
      lokasi_slug: 'location_slug',
      lantai: 'floor',
      luas_m2: 'size_m2',
      tipe: 'type',
      harga_bulanan: 'monthly_price',
      status: 'status',
      fasilitas: 'facilities',
      foto_urls: 'photo_urls',
      catatan: 'notes',
      aktif: 'active',
    },
    denah: {
      lokasi_slug: 'location_slug',
      lantai: 'floor',
      baris: 'row',
      sel: 'cells',
      arah: 'direction',
    },
  },
}

const CONFIG_KEY_NAMES: Record<SheetLang, Record<string, string>> = {
  id: {
    brand: 'brand',
    tagline: 'tagline',
    wa_default: 'wa_default',
    alamat_kantor: 'alamat_kantor',
    bahasa: 'bahasa',
    mata_uang: 'mata_uang',
    warna_utama: 'warna_utama',
    warna_aksen: 'warna_aksen',
    judul_utama: 'judul_utama',
    judul_kamar: 'judul_kamar',
    judul_ketersediaan: 'judul_ketersediaan',
    judul_kontak: 'judul_kontak',
    teks_kontak: 'teks_kontak',
  },
  en: {
    brand: 'brand',
    tagline: 'tagline',
    wa_default: 'whatsapp',
    alamat_kantor: 'office_address',
    bahasa: 'main_language',
    mata_uang: 'currency',
    warna_utama: 'main_color',
    warna_aksen: 'accent_color',
    judul_utama: 'headline',
    judul_kamar: 'rooms_heading',
    judul_ketersediaan: 'availability_heading',
    judul_kontak: 'contact_heading',
    teks_kontak: 'contact_text',
  },
}

function splitSuffix(column: string): { base: string; suffix: string } {
  const match = column.match(/^(.*)_(id|en)$/)
  return match
    ? { base: match[1], suffix: `_${match[2]}` }
    : { base: column, suffix: '' }
}

function columnName(
  tab: SheetTabName,
  column: string,
  lang: SheetLang,
): string {
  const { base, suffix } = splitSuffix(column)
  if (tab === 'config') {
    return `${CONFIG_KEY_NAMES[lang][base] ?? base}${suffix}`
  }
  const names = COLUMN_NAMES[lang][tab]
  return `${names[base] ?? base}${suffix}`
}

function baseName(value: string): string {
  return value.replace(/_(id|en)$/, '')
}

function detectLang(
  tab: SheetTabName,
  rawValues: Array<string>,
): SheetLang | null {
  let idCount = 0
  let enCount = 0
  for (const raw of rawValues) {
    const base = baseName(raw)
    if (tab === 'config') {
      for (const [canonical, idName] of Object.entries(CONFIG_KEY_NAMES.id)) {
        const enName = CONFIG_KEY_NAMES.en[canonical]
        if (!enName || idName === enName) continue
        if (base === idName) idCount += 1
        if (base === enName) enCount += 1
      }
      continue
    }
    for (const [canonical, idName] of Object.entries(COLUMN_NAMES.id[tab])) {
      const enName = COLUMN_NAMES.en[tab][canonical]
      if (!enName || idName === enName) continue
      if (base === idName) idCount += 1
      if (base === enName) enCount += 1
    }
  }
  if (enCount > idCount) return 'en'
  if (idCount > 0) return 'id'
  return null
}

type ParsedTab = {
  headers: Array<string>
  rawHeaders: Map<string, string>
  records: Array<Record<string, string>>
  rawKeys: Array<string>
  lang: SheetLang | null
}

type ConfigEntry = { row: number; value: string; key: string }

type TabFailure = {
  code: 'tab_html' | 'tab_unreachable'
  value?: string
  key: string
}

/** Accepts a raw Sheet ID or a full Google Sheets link. */
export function extractSheetId(input: string): string {
  const value = input.trim()
  const match = value.match(/\/d\/([^/?#]+)/)
  return match ? match[1] : value
}

function parseTab(tab: SheetTabName, csv: string): ParsedTab {
  const rows = parseCsv(csv).filter((row) =>
    row.some((cell) => cell.trim() !== ''),
  )
  const headerRow = rows[0] ?? []
  const headers = headerRow
    .map((header) => canonicalColumn(tab, header))
    .filter(Boolean)
  const rawHeaders = new Map<string, string>()
  for (const header of headerRow) {
    const canonical = canonicalColumn(tab, header)
    if (!canonical) continue
    const raw = stripOptionalSuffix(header.trim().toLowerCase())
    if (!rawHeaders.has(canonical) || raw === canonical)
      rawHeaders.set(canonical, raw)
  }
  const rawRecords = csvToRecords(csv)
  const records = canonicalRecords(tab, rawRecords)
  const rawKeys =
    tab === 'config'
      ? rawRecords.map((record) =>
          stripOptionalSuffix(record.key.trim().toLowerCase()),
        )
      : []
  const markerValues =
    tab === 'config' ? rawKeys : Array.from(rawHeaders.values())
  return {
    headers,
    rawHeaders,
    records,
    rawKeys,
    lang: detectLang(tab, markerValues),
  }
}

function tabFailure(result: TabResult): TabFailure | null {
  if (!result.ok) {
    if (result.error === HTML_ERROR) return { code: 'tab_html', key: 'html' }
    return {
      code: 'tab_unreachable',
      value: result.error,
      key: `error:${result.error}`,
    }
  }
  // A revoked share returns Google's HTML sign-in page with HTTP 200.
  if (result.csv.trimStart().startsWith('<'))
    return { code: 'tab_html', key: 'html' }
  return null
}

function failureProblem(tab: string, failure: TabFailure): SheetProblem {
  return failure.value === undefined
    ? { tab, code: failure.code }
    : { tab, code: failure.code, value: failure.value }
}

function displayColumn(
  parsed: ParsedTab | undefined,
  tab: SheetTabName,
  column: string,
  lang: SheetLang,
): string {
  const raw = parsed?.rawHeaders.get(column)
  if (raw) return raw
  return columnName(tab, column, lang)
}

function validateRows<T>(
  schema: ZodType<T>,
  parsed: ParsedTab,
  tab: SheetTabName,
  tabName: string,
  lang: SheetLang,
  problems: Array<SheetProblem>,
): Array<T> {
  const rows: Array<T> = []
  parsed.records.forEach((record, index) => {
    const result = schema.safeParse(record)
    if (result.success) {
      rows.push(result.data)
      return
    }
    for (const issue of result.error.issues) {
      const column = issue.path.map(String).join('.') || 'value'
      problems.push({
        tab: tabName,
        row: index + 2,
        column: displayColumn(parsed, tab, column, lang),
        code: 'required_cell',
      })
    }
  })
  return rows
}

function checkWaDefault(
  last: Map<string, ConfigEntry>,
  tab: string,
  lang: SheetLang,
  errors: Array<SheetProblem>,
): void {
  const entry = last.get('wa_default')
  if (!entry) {
    errors.push({
      tab,
      column: columnName('config', 'wa_default', lang),
      code: 'wa_default_missing',
    })
    return
  }
  if (entry.value === '') {
    errors.push({
      tab,
      row: entry.row,
      column: entry.key,
      code: 'wa_default_empty',
    })
    return
  }
  const digits = entry.value.replace(/[^0-9]/g, '')
  if (digits === PLACEHOLDER_WA) {
    errors.push({
      tab,
      row: entry.row,
      column: entry.key,
      code: 'wa_default_placeholder',
      value: entry.value,
    })
    return
  }
  if (digits.startsWith('0')) {
    errors.push({
      tab,
      row: entry.row,
      column: entry.key,
      code: 'wa_default_country_code',
      value: entry.value,
    })
    return
  }
  if (digits.length < 8 || digits.length > 15) {
    errors.push({
      tab,
      row: entry.row,
      column: entry.key,
      code: 'wa_default_length',
      value: entry.value,
    })
  }
}

function checkConfig(
  parsed: ParsedTab,
  tab: string,
  lang: SheetLang,
  errors: Array<SheetProblem>,
): void {
  // Same key normalisation and last-wins lookup as sheet.ts toConfig().
  const last = new Map<string, ConfigEntry>()
  parsed.records.forEach((record, index) => {
    const key = record.key.trim().toLowerCase()
    if (!key) return
    const rawKey = parsed.rawKeys[index]
    last.set(key, {
      row: index + 2,
      value: record.value.trim(),
      key: rawKey || columnName('config', key, lang),
    })
  })

  checkWaDefault(last, tab, lang, errors)

  const checks: Array<{
    key: string
    valid: (value: string) => boolean
    code: SheetProblemCode
  }> = [
    {
      key: 'bahasa',
      valid: isValidBahasa,
      code: 'invalid_bahasa',
    },
    {
      key: 'mata_uang',
      valid: isValidIso4217,
      code: 'invalid_currency',
    },
    {
      key: 'warna_utama',
      valid: isHexColor,
      code: 'invalid_color',
    },
    {
      key: 'warna_aksen',
      valid: isHexColor,
      code: 'invalid_color',
    },
  ]

  for (const check of checks) {
    const entry = last.get(check.key)
    if (!entry || entry.value === '') continue
    if (!check.valid(entry.value)) {
      errors.push({
        tab,
        row: entry.row,
        column: entry.key,
        code: check.code,
        value: entry.value,
      })
    }
  }
}

/**
 * Pure checks over the four gviz CSV bodies. The script only fetches and
 * prints; every decision lives here so it can be unit-tested.
 */
export function checkSheet(tabs: SheetTabs): SheetCheckResult {
  const errors: Array<SheetProblem> = []
  const notes: Array<SheetProblem> = []
  const counts = { lokasi: 0, kamar: 0, denah: 0 }

  const required = REQUIRED_TABS.map((tab) => ({
    tab,
    failure: tabFailure(tabs[tab]),
  }))
  const failedRequired = required.filter((entry) => entry.failure !== null)
  const allRequiredFailed =
    failedRequired.length === REQUIRED_TABS.length &&
    new Set(failedRequired.map((entry) => entry.failure?.key)).size === 1

  if (allRequiredFailed) {
    const failure = failedRequired[0].failure as TabFailure
    errors.push(
      failureProblem(
        failedRequired.map((entry) => TAB_NAMES.id[entry.tab]).join(', '),
        failure,
      ),
    )
    return { errors, notes, counts }
  }

  const unusable = new Set<SheetTabName>()
  const parsedTabs: Partial<Record<SheetTabName, ParsedTab>> = {}

  for (const tab of ['config', 'lokasi', 'kamar', 'denah'] as const) {
    if (unusable.has(tab)) continue
    const raw = tabs[tab]
    if (tabFailure(raw) !== null) {
      unusable.add(tab)
      continue
    }
    if (!raw.ok) continue
    parsedTabs[tab] = parseTab(tab, raw.csv)
  }

  const langVotes: Record<SheetLang, number> = { id: 0, en: 0 }
  for (const parsed of Object.values(parsedTabs)) {
    if (parsed.lang) langVotes[parsed.lang] += 1
  }
  const sheetLang: SheetLang = langVotes.en > langVotes.id ? 'en' : 'id'

  for (const entry of failedRequired) {
    const failure = entry.failure as TabFailure
    errors.push(failureProblem(TAB_NAMES[sheetLang][entry.tab], failure))
    unusable.add(entry.tab)
  }

  const kamarFailure = tabFailure(tabs.kamar)
  if (kamarFailure) {
    errors.push(failureProblem(TAB_NAMES[sheetLang].kamar, kamarFailure))
    unusable.add('kamar')
  }

  const denahFailure = tabFailure(tabs.denah)
  if (denahFailure) {
    notes.push({
      tab: TAB_NAMES[sheetLang].denah,
      code: 'optional_tab_missing',
    })
    unusable.add('denah')
  }

  const tables: Partial<Record<SheetTabName, ParsedTab>> = {}

  for (const tab of ['config', 'lokasi', 'kamar', 'denah'] as const) {
    if (unusable.has(tab)) continue
    const parsed = parsedTabs[tab]
    if (!parsed) continue
    const present = new Set(parsed.headers)
    const lang = parsed.lang ?? sheetLang
    const displayTab = TAB_NAMES[lang][tab]

    if (tab === 'denah') {
      if (!present.has('sel')) {
        notes.push({ tab: displayTab, code: 'optional_tab_missing' })
        continue
      }
      tables.denah = parsed
      continue
    }

    const requiredColumns = REQUIRED_COLUMNS[tab]
    const missing = requiredColumns.filter((column) => !present.has(column))

    // gviz returns the first tab for an unknown tab name, so a header that
    // matches none of the expected columns means the tab is missing/renamed.
    if (missing.length === requiredColumns.length) {
      if (tab === 'kamar') {
        notes.push({ tab: displayTab, code: 'optional_tab_missing' })
      } else {
        errors.push({
          tab: displayTab,
          code: 'tab_missing',
          value: requiredColumns
            .map((column) => columnName(tab, column, lang))
            .join(', '),
        })
        unusable.add(tab)
      }
      continue
    }

    if (missing.length > 0) {
      for (const column of missing) {
        errors.push({
          tab: displayTab,
          column: displayColumn(parsed, tab, column, lang),
          code: 'missing_column',
        })
      }
      unusable.add(tab)
      continue
    }

    tables[tab] = parsed
  }

  if (tables.config) {
    const parsed = tables.config
    const lang = parsed.lang ?? sheetLang
    const displayTab = TAB_NAMES[lang].config
    validateRows(configRowSchema, parsed, 'config', displayTab, lang, errors)
    checkConfig(parsed, displayTab, lang, errors)
  }

  const lokasiSlugs = new Set<string>()
  if (tables.lokasi) {
    const parsed = tables.lokasi
    const lang = parsed.lang ?? sheetLang
    const displayTab = TAB_NAMES[lang].lokasi
    const rows = validateRows(
      lokasiSchema,
      parsed,
      'lokasi',
      displayTab,
      lang,
      errors,
    )
    counts.lokasi = rows.length

    const firstRowBySlug = new Map<string, number>()
    parsed.records.forEach((record, index) => {
      const slug = record.slug.trim().toLowerCase()
      if (!slug) return
      lokasiSlugs.add(slug)
      const rowNumber = index + 2
      const firstRow = firstRowBySlug.get(slug)
      if (firstRow !== undefined) {
        errors.push({
          tab: displayTab,
          row: rowNumber,
          column: displayColumn(parsed, 'lokasi', 'slug', lang),
          code: 'duplicate_slug',
          value: slug,
        })
        return
      }
      firstRowBySlug.set(slug, rowNumber)
    })
  }

  if (tables.kamar) {
    const parsed = tables.kamar
    const lang = parsed.lang ?? sheetLang
    const displayTab = TAB_NAMES[lang].kamar
    const rows = validateRows(
      kamarSchema,
      parsed,
      'kamar',
      displayTab,
      lang,
      errors,
    )
    counts.kamar = rows.length

    if (tables.lokasi) {
      parsed.records.forEach((record, index) => {
        const slug = record.lokasi_slug.trim().toLowerCase()
        if (!slug) return
        if (!lokasiSlugs.has(slug)) {
          errors.push({
            tab: displayTab,
            row: index + 2,
            column: displayColumn(parsed, 'kamar', 'lokasi_slug', lang),
            code: 'unknown_lokasi_slug',
            value: slug,
          })
        }
      })
    }
  }

  if (tables.denah) {
    const parsed = tables.denah
    const lang = parsed.lang ?? sheetLang
    const displayTab = TAB_NAMES[lang].denah
    const rows = validateRows(
      denahRowSchema,
      parsed,
      'denah',
      displayTab,
      lang,
      errors,
    )
    counts.denah = rows.length
  }

  return { errors, notes, counts }
}

function sheetFamily(tab: string): SheetLang {
  return tab === TAB_NAMES.en.lokasi ||
    tab === TAB_NAMES.en.kamar ||
    tab === TAB_NAMES.en.denah
    ? 'en'
    : 'id'
}

const problemText: Record<
  Locale,
  Record<SheetProblemCode, (problem: SheetProblem) => string>
> = {
  id: {
    tab_unreachable: (p) =>
      `${p.tab}: Sheet tidak bisa dibaca (${p.value}). Periksa File > Share > Anyone with the link, Viewer.`,
    tab_html: (p) =>
      `${p.tab}: Google mengembalikan halaman HTML, bukan CSV, jadi Sheet tidak bisa dibaca. Pastikan Sheet dibagikan lewat File > Share > Anyone with the link, Viewer.`,
    tab_missing: (p) =>
      `${p.tab}: tab tidak ditemukan atau namanya berubah. Pastikan ada tab ${p.tab} dengan kolom ${p.value}.`,
    missing_column: (p) =>
      `${p.tab}: kolom wajib ${p.column} tidak ditemukan. Tambahkan kolom ${p.column} di baris pertama.`,
    optional_tab_missing: (p) =>
      `${p.tab}: tab tidak ditemukan, dilewati (opsional).`,
    required_cell: (p) =>
      `${p.tab} baris ${p.row}: kolom ${p.column} wajib diisi. Isi dengan nilai yang benar.`,
    duplicate_slug: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} "${p.value}" sudah dipakai di baris lain. Ganti ${p.column} ini agar unik.`,
    unknown_lokasi_slug: (p) => {
      const family = sheetFamily(p.tab)
      return `${p.tab} baris ${p.row}: ${p.column} "${p.value}" tidak ada di tab ${TAB_NAMES[family].lokasi}. Samakan dengan kolom ${COLUMN_NAMES[family].lokasi.slug}.`
    },
    wa_default_missing: (p) =>
      `${p.tab}: baris ${p.column} belum ada. Tambahkan baris dengan key ${p.column} dan nomor WhatsApp, misalnya 628123456789.`,
    wa_default_empty: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} masih kosong. Isi dengan nomor WhatsApp yang diawali kode negara, misalnya 628123456789.`,
    wa_default_placeholder: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} masih berisi placeholder "${p.value}". Ganti dengan nomor WhatsApp asli.`,
    wa_default_country_code: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} "${p.value}" diawali 0. Tulis dengan kode negara, misalnya 62.`,
    wa_default_length: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} "${p.value}" harus 8 sampai 15 digit. Periksa lagi nomornya.`,
    invalid_bahasa: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} "${p.value}" tidak didukung. Isi id atau en.`,
    invalid_currency: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} "${p.value}" bukan kode ISO 4217 yang valid. Isi kode mata uang 3 huruf seperti IDR atau USD.`,
    invalid_color: (p) =>
      `${p.tab} baris ${p.row}: ${p.column} "${p.value}" harus berformat #rrggbb. Contoh: #ffaa00.`,
  },
  en: {
    tab_unreachable: (p) =>
      `${p.tab}: sheet is not shared or unreachable (${p.value}). Check File > Share > Anyone with the link, Viewer.`,
    tab_html: (p) =>
      `${p.tab}: Google returned an HTML page instead of CSV, so the sheet is not shared or unreachable. Check File > Share > Anyone with the link, Viewer.`,
    tab_missing: (p) =>
      `${p.tab}: tab is missing or renamed. Make sure a ${p.tab} tab exists with columns ${p.value}.`,
    missing_column: (p) =>
      `${p.tab}: required column ${p.column} is missing. Add a ${p.column} column in row 1.`,
    optional_tab_missing: (p) => `${p.tab}: tab not found, skipped (optional).`,
    required_cell: (p) =>
      `${p.tab} row ${p.row}: the ${p.column} column is required. Fill it in.`,
    duplicate_slug: (p) =>
      `${p.tab} row ${p.row}: ${p.column} "${p.value}" is already used on another row. Give this row a unique ${p.column}.`,
    unknown_lokasi_slug: (p) => {
      const family = sheetFamily(p.tab)
      const lokasiTab = TAB_NAMES[family].lokasi
      const slugColumn = COLUMN_NAMES[family].lokasi.slug
      return `${p.tab} row ${p.row}: ${p.column} "${p.value}" is not in the ${lokasiTab} tab. Match it with the ${slugColumn} column.`
    },
    wa_default_missing: (p) =>
      `${p.tab}: the ${p.column} row is missing. Add a row with key ${p.column} and a WhatsApp number, for example 628123456789.`,
    wa_default_empty: (p) =>
      `${p.tab} row ${p.row}: ${p.column} is empty. Fill it with a WhatsApp number including the country code, for example 628123456789.`,
    wa_default_placeholder: (p) =>
      `${p.tab} row ${p.row}: ${p.column} is still the placeholder "${p.value}". Replace it with the real WhatsApp number.`,
    wa_default_country_code: (p) =>
      `${p.tab} row ${p.row}: ${p.column} "${p.value}" starts with 0. Write it with a country code, for example 62.`,
    wa_default_length: (p) =>
      `${p.tab} row ${p.row}: ${p.column} "${p.value}" must be 8 to 15 digits. Check the number again.`,
    invalid_bahasa: (p) =>
      `${p.tab} row ${p.row}: ${p.column} "${p.value}" is not supported. Use id or en.`,
    invalid_currency: (p) =>
      `${p.tab} row ${p.row}: ${p.column} "${p.value}" is not a valid ISO 4217 code. Use a 3 letter currency code such as IDR or USD.`,
    invalid_color: (p) =>
      `${p.tab} row ${p.row}: ${p.column} "${p.value}" must be #rrggbb. Example: #ffaa00.`,
  },
}

export function formatProblem(problem: SheetProblem, locale: Locale): string {
  return problemText[locale][problem.code](problem)
}
