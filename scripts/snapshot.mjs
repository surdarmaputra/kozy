/**
 * Refreshes the dev seed src/data/snapshot.json from the live Sheet.
 *
 *   SHEET_ID=... node scripts/snapshot.mjs
 *
 * This file is a development seed, not a runtime fallback: the app renders it
 * only when SHEET_ID is unset (local dev, the CI build). A failed fetch in
 * production serves the last copy read successfully instead (see src/lib/store.ts).
 * make-sheet-template.py also builds the client .xlsx from it, so commit it
 * after any structural change to the Sheet.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { fetchSheetTabs } from '../src/lib/tabs.ts'
import { csvToRecords } from '../src/lib/csv.ts'
import { canonicalRecords } from '../src/lib/schema.ts'

const sheetId = process.env.SHEET_ID
if (!sheetId) {
  console.error('SHEET_ID is required')
  process.exit(1)
}

const tabs = await fetchSheetTabs(sheetId)
for (const tab of ['config', 'lokasi', 'kamar']) {
  const result = tabs[tab]
  if (!result.ok) throw new Error(`${tab}: ${result.error}`)
}
if (tabs.config.csv.trim() === '') throw new Error('the config tab is missing')

const read = (tab) => {
  const result = tabs[tab]
  if (!result.ok || result.csv.trim() === '') return []
  return canonicalRecords(tab, csvToRecords(result.csv))
}

const config = read('config')
const lokasi = read('lokasi')
const kamar = read('kamar')
// Optional tab: an owner may never make it. Its absence is not an error.
const denah = read('denah')

if (lokasi.length === 0) throw new Error('the lokasi tab is empty')

const target = fileURLToPath(
  new URL('../src/data/snapshot.json', import.meta.url),
)
writeFileSync(
  target,
  JSON.stringify({ config, lokasi, kamar, denah }, null, 2) + '\n',
)
console.log(
  `snapshot written: ${lokasi.length} lokasi, ${kamar.length} kamar, ${denah.length} baris denah`,
)
