/**
 * Checks a Google Sheet before deploying Kozy.
 *
 *   npm run check:sheet -- <sheet id or link>
 *   npm run check:sheet                  # falls back to SHEET_ID from .env
 *
 * Fetches each tab from gviz and hands the bodies to src/lib/check-sheet.ts.
 * Prints one plain line per problem and exits 1 on any error.
 */
import {
  checkSheet,
  extractSheetId,
  formatProblem,
} from '../src/lib/check-sheet.ts'
import { fetchSheetTabs } from '../src/lib/tabs.ts'

const raw = (process.argv[2] ?? process.env.SHEET_ID ?? '').trim()
const sheetId = extractSheetId(raw)
if (!sheetId) {
  console.error('Usage: npm run check:sheet -- <sheet id or link>')
  process.exit(1)
}

const tabs = await fetchSheetTabs(sheetId)
const result = checkSheet(tabs)

for (const note of result.notes) console.log(formatProblem(note, 'en'))
for (const error of result.errors) console.error(formatProblem(error, 'en'))

if (result.errors.length > 0) process.exit(1)

console.log(
  `Sheet OK: ${result.counts.lokasi} lokasi, ${result.counts.kamar} kamar, ${result.counts.denah} denah`,
)
