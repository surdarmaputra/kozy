import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { clearCatalogCache, getCatalog, checkLiveSheet } from './sheet'
import type { SheetProblem } from './check-sheet'
import type { Locale } from '#/lib/i18n/locale'

/** Every page reads through this. The handler body is stripped from the client
 *  bundle, so the Sheet URL and the seed data never ship to the browser.
 *  Resolves to null when the Sheet is unreachable and no copy has been saved. */
export const loadCatalog = createServerFn({ method: 'GET' }).handler(() =>
  getCatalog(),
)

export type PurgeStatus = 'disabled' | 'forbidden' | 'unreadable' | 'updated'

export type PurgeDiagnostics = {
  source: 'sheet' | 'seed' | 'cache'
  lokasi: number
  kamar: number
  bahasa: Locale
  mata_uang: string
  problems: Array<SheetProblem>
  notes: Array<SheetProblem>
}

export type PurgeResult = {
  status: PurgeStatus
  /** Filled in only after a successful refresh so the page can confirm what
   *  the Sheet returned, without ever carrying the secret. */
  diagnostics?: PurgeDiagnostics
}

export async function refreshSheet(secret: string): Promise<PurgeResult> {
  const expected = process.env.PURGE_SECRET ?? ''

  if (!expected) return { status: 'disabled' }

  if (secret !== expected) return { status: 'forbidden' }

  clearCatalogCache()

  // Re-read straight away so the page can report what the Sheet actually
  // returned, not just that a cache was dropped.
  const catalog = await getCatalog()

  if (!catalog) return { status: 'unreadable' }

  const check = await checkLiveSheet()

  return {
    status: 'updated',
    diagnostics: {
      source: catalog.source,
      lokasi: catalog.lokasi.filter((item) => item.aktif).length,
      kamar: catalog.kamar.filter((item) => item.aktif).length,
      bahasa: catalog.config.bahasa ?? 'id',
      mata_uang: catalog.config.mata_uang ?? 'IDR',
      problems: check?.errors ?? [],
      notes: check?.notes ?? [],
    },
  }
}

export const purgeSheetCache = createServerFn({ method: 'GET' })
  .validator(z.object({ secret: z.string().default('') }))
  .handler(({ data }) => refreshSheet(data.secret))
