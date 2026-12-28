import { csvToRecords, parseCsv } from './csv.ts'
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
  parseRows,
} from './schema.ts'

export type SheetTabName = 'config' | 'lokasi' | 'kamar' | 'denah'

/** One fetched tab: the CSV body when Google answered, or why it did not. */
export type TabResult = { ok: true; csv: string } | { ok: false; error: string }

export type SheetTabs = Record<SheetTabName, TabResult>

export type SheetCheckResult = {
  errors: Array<string>
  notes: Array<string>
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

type ParsedTab = {
  headers: Array<string>
  records: Array<Record<string, string>>
}

type ConfigEntry = { row: number; value: string }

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
  const headers = (rows[0] ?? [])
    .map((header) => canonicalColumn(tab, header))
    .filter(Boolean)
  return { headers, records: canonicalRecords(tab, csvToRecords(csv)) }
}

function tabFailure(result: TabResult): string | null {
  if (!result.ok) return result.error
  // A revoked share returns Google's HTML sign-in page with HTTP 200.
  if (result.csv.trimStart().startsWith('<'))
    return 'Google returned an HTML page instead of CSV'
  return null
}

function checkWaDefault(
  last: Map<string, ConfigEntry>,
  errors: Array<string>,
): void {
  const entry = last.get('wa_default')
  if (!entry) {
    errors.push('config: wa_default row is missing or empty')
    return
  }
  if (entry.value === '') {
    errors.push(`config row ${entry.row}: wa_default is empty`)
    return
  }
  const digits = entry.value.replace(/[^0-9]/g, '')
  if (digits === PLACEHOLDER_WA) {
    errors.push(
      `config row ${entry.row}: wa_default is still the placeholder ${PLACEHOLDER_WA}`,
    )
    return
  }
  if (digits.startsWith('0')) {
    errors.push(
      `config row ${entry.row}: wa_default must not start with 0 (use a country code, got "${entry.value}")`,
    )
    return
  }
  if (digits.length < 8 || digits.length > 15) {
    errors.push(
      `config row ${entry.row}: wa_default must be 8-15 digits (got "${entry.value}")`,
    )
  }
}

function checkConfig(
  records: Array<Record<string, string>>,
  errors: Array<string>,
): void {
  // Same key normalisation and last-wins lookup as sheet.ts toConfig().
  const last = new Map<string, ConfigEntry>()
  records.forEach((record, index) => {
    const key = record.key.trim().toLowerCase()
    if (!key) return
    last.set(key, { row: index + 2, value: record.value.trim() })
  })

  checkWaDefault(last, errors)

  const checks: Array<{
    key: string
    valid: (value: string) => boolean
    message: string
  }> = [
    {
      key: 'bahasa',
      valid: isValidBahasa,
      message: 'bahasa must be id or en',
    },
    {
      key: 'mata_uang',
      valid: isValidIso4217,
      message: 'mata_uang must be a valid ISO 4217 code',
    },
    {
      key: 'warna_utama',
      valid: isHexColor,
      message: 'warna_utama must be #rrggbb',
    },
    {
      key: 'warna_aksen',
      valid: isHexColor,
      message: 'warna_aksen must be #rrggbb',
    },
  ]

  for (const check of checks) {
    const entry = last.get(check.key)
    if (!entry || entry.value === '') continue
    if (!check.valid(entry.value)) {
      errors.push(
        `config row ${entry.row}: ${check.message} (got "${entry.value}")`,
      )
    }
  }
}

/**
 * Pure checks over the four gviz CSV bodies. The script only fetches and
 * prints; every decision and message lives here so it can be unit-tested.
 */
export function checkSheet(tabs: SheetTabs): SheetCheckResult {
  const errors: Array<string> = []
  const notes: Array<string> = []
  const counts = { lokasi: 0, kamar: 0, denah: 0 }

  const required = REQUIRED_TABS.map((tab) => ({
    tab,
    failure: tabFailure(tabs[tab]),
  }))
  const failedRequired = required.filter((entry) => entry.failure !== null)
  const allRequiredFailed =
    failedRequired.length === REQUIRED_TABS.length &&
    new Set(failedRequired.map((entry) => entry.failure)).size === 1

  if (allRequiredFailed) {
    errors.push(
      `${REQUIRED_TABS.join(', ')}: sheet is not shared or unreachable (${failedRequired[0].failure})`,
    )
    return { errors, notes, counts }
  }

  const unusable = new Set<SheetTabName>()

  for (const entry of failedRequired) {
    errors.push(
      `${entry.tab}: sheet is not shared or unreachable (${entry.failure})`,
    )
    unusable.add(entry.tab)
  }

  const kamarFailure = tabFailure(tabs.kamar)
  if (kamarFailure) {
    errors.push(`kamar: sheet is not shared or unreachable (${kamarFailure})`)
    unusable.add('kamar')
  }

  const denahFailure = tabFailure(tabs.denah)
  if (denahFailure) {
    notes.push('denah: tab not found or unreadable, skipped (optional)')
    unusable.add('denah')
  }

  const tables: Partial<Record<SheetTabName, ParsedTab>> = {}

  for (const tab of ['config', 'lokasi', 'kamar', 'denah'] as const) {
    if (unusable.has(tab)) continue
    const raw = tabs[tab]
    if (!raw.ok) continue

    const parsed = parseTab(tab, raw.csv)
    const present = new Set(parsed.headers)

    if (tab === 'denah') {
      if (!present.has('sel')) {
        notes.push('denah: tab not found, skipped (optional)')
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
        notes.push('kamar: tab not found, skipped (optional)')
      } else {
        errors.push(
          `${tab}: tab is missing or renamed (expected columns: ${requiredColumns.join(', ')})`,
        )
        unusable.add(tab)
      }
      continue
    }

    if (missing.length > 0) {
      for (const column of missing) {
        errors.push(`${tab}: missing required column "${column}"`)
      }
      unusable.add(tab)
      continue
    }

    tables[tab] = parsed
  }

  if (tables.config) {
    const skipped: Array<string> = []
    parseRows(configRowSchema, tables.config.records, 'config', skipped)
    errors.push(...skipped)
    checkConfig(tables.config.records, errors)
  }

  const lokasiSlugs = new Set<string>()
  if (tables.lokasi) {
    const skipped: Array<string> = []
    const rows = parseRows(
      lokasiSchema,
      tables.lokasi.records,
      'lokasi',
      skipped,
    )
    errors.push(...skipped)
    counts.lokasi = rows.length

    const firstRowBySlug = new Map<string, number>()
    tables.lokasi.records.forEach((record, index) => {
      const slug = record.slug.trim().toLowerCase()
      if (!slug) return
      lokasiSlugs.add(slug)
      const rowNumber = index + 2
      const firstRow = firstRowBySlug.get(slug)
      if (firstRow !== undefined) {
        errors.push(
          `lokasi row ${rowNumber}: duplicate slug "${slug}" (first used on row ${firstRow})`,
        )
        return
      }
      firstRowBySlug.set(slug, rowNumber)
    })
  }

  if (tables.kamar) {
    const skipped: Array<string> = []
    const rows = parseRows(kamarSchema, tables.kamar.records, 'kamar', skipped)
    errors.push(...skipped)
    counts.kamar = rows.length

    if (tables.lokasi) {
      tables.kamar.records.forEach((record, index) => {
        const slug = record.lokasi_slug.trim().toLowerCase()
        if (!slug) return
        if (!lokasiSlugs.has(slug)) {
          errors.push(
            `kamar row ${index + 2}: lokasi_slug "${slug}" has no matching slug in the lokasi tab`,
          )
        }
      })
    }
  }

  if (tables.denah) {
    const skipped: Array<string> = []
    const rows = parseRows(
      denahRowSchema,
      tables.denah.records,
      'denah',
      skipped,
    )
    errors.push(...skipped)
    counts.denah = rows.length
  }

  return { errors, notes, counts }
}
