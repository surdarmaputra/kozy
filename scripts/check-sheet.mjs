/**
 * Checks a Google Sheet before deploying Kozy.
 *
 *   npm run check:sheet -- <sheet id or link>
 *   npm run check:sheet                  # falls back to SHEET_ID from .env
 *
 * Fetches each tab from gviz and hands the bodies to src/lib/check-sheet.ts.
 * Prints one plain line per problem and exits 1 on any error.
 */
import { checkSheet, extractSheetId } from '../src/lib/check-sheet.ts'

const TABS = ['config', 'lokasi', 'kamar', 'denah']

const raw = (process.argv[2] ?? process.env.SHEET_ID ?? '').trim()
const sheetId = extractSheetId(raw)
if (!sheetId) {
  console.error('Usage: npm run check:sheet -- <sheet id or link>')
  process.exit(1)
}

const base = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&headers=1&sheet=`

async function fetchTab(tab) {
  try {
    const response = await fetch(`${base}${encodeURIComponent(tab)}`, {
      signal: AbortSignal.timeout(15000),
      headers: { accept: 'text/csv' },
    })
    if (!response.ok) return { ok: false, error: `HTTP ${response.status}` }
    return { ok: true, csv: await response.text() }
  } catch (error) {
    return {
      ok: false,
      error: `fetch failed: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}

const results = await Promise.all(TABS.map((tab) => fetchTab(tab)))
const tabs = Object.fromEntries(TABS.map((tab, index) => [tab, results[index]]))
const result = checkSheet(tabs)

for (const note of result.notes) console.log(note)
for (const error of result.errors) console.error(error)

if (result.errors.length > 0) process.exit(1)

console.log(
  `Sheet OK: ${result.counts.lokasi} lokasi, ${result.counts.kamar} kamar, ${result.counts.denah} denah`,
)
