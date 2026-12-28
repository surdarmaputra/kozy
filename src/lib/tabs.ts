/** The one place that fetches gviz tabs. Shared by `sheet.ts`, the build
 *  snapshot plugin and both scripts (`node --experimental-strip-types` loads
 *  this file directly, so its imports keep `.ts`). */
import { parseCsv } from './csv.ts'
import { canonicalColumn } from './schema.ts'
import type { SheetTab } from './schema.ts'
import type { SheetTabs, TabResult } from './check-sheet.ts'

const FETCH_TIMEOUT_MS = 8000

const indonesianTabs: Record<SheetTab, string> = {
  config: 'config',
  lokasi: 'lokasi',
  kamar: 'kamar',
  denah: 'denah',
}

const englishTabs: Record<SheetTab, string> = {
  config: 'config',
  lokasi: 'locations',
  kamar: 'rooms',
  denah: 'floor_plan',
}

function gvizUrl(sheetId: string, tab: string): string {
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`
}

async function fetchRaw(sheetId: string, tab: string): Promise<TabResult> {
  try {
    const response = await fetch(gvizUrl(sheetId, tab), {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { accept: 'text/csv' },
    })
    if (!response.ok) return { ok: false, error: `HTTP ${response.status}` }
    const body = await response.text()
    // A revoked share link returns a Google sign-in page with a 200.
    if (body.trimStart().startsWith('<'))
      return { ok: false, error: 'Google returned an HTML page instead of CSV' }
    return { ok: true, csv: body }
  } catch (error) {
    return {
      ok: false,
      error: `fetch failed: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}

function headersOf(tab: SheetTab, csv: string): Set<string> {
  const rows = parseCsv(csv)
  const headers = rows[0] ?? []
  return new Set(
    headers.map((header) => canonicalColumn(tab, header)).filter(Boolean),
  )
}

/** gviz answers an unknown tab name with HTTP 200 and the first tab, so a tab
 *  only exists when its header carries the marker columns for its shape. */
function recognises(tab: SheetTab, csv: string): boolean {
  const headers = headersOf(tab, csv)
  switch (tab) {
    case 'config':
      return headers.has('key') && headers.has('value')
    case 'lokasi':
      return headers.has('slug')
    case 'kamar':
      return headers.has('kode')
    case 'denah':
      return headers.has('sel')
  }
}

function settle(tab: SheetTab, result: TabResult): TabResult {
  if (!result.ok) return result
  if (!recognises(tab, result.csv)) return { ok: true, csv: '' }
  return result
}

export async function fetchSheetTabs(sheetId: string): Promise<SheetTabs> {
  const [config, lokasi, kamar, denah] = await Promise.all([
    fetchRaw(sheetId, indonesianTabs.config),
    fetchRaw(sheetId, indonesianTabs.lokasi),
    fetchRaw(sheetId, indonesianTabs.kamar),
    fetchRaw(sheetId, indonesianTabs.denah),
  ])

  if (!lokasi.ok) {
    return {
      config: settle('config', config),
      lokasi,
      kamar: settle('kamar', kamar),
      denah: settle('denah', denah),
    }
  }

  if (recognises('lokasi', lokasi.csv)) {
    return {
      config: settle('config', config),
      lokasi,
      kamar: settle('kamar', kamar),
      denah: settle('denah', denah),
    }
  }

  const [englishLokasi, englishKamar, englishDenah] = await Promise.all([
    fetchRaw(sheetId, englishTabs.lokasi),
    fetchRaw(sheetId, englishTabs.kamar),
    fetchRaw(sheetId, englishTabs.denah),
  ])
  return {
    config: settle('config', config),
    lokasi: settle('lokasi', englishLokasi),
    kamar: settle('kamar', englishKamar),
    denah: settle('denah', englishDenah),
  }
}
