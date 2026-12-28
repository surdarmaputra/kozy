import { csvToRecords } from './csv'
import { fetchSheetTabs } from './tabs.ts'
import { checkSheet } from './check-sheet'
import {
  canonicalRecords,
  configRowSchema,
  denahRowSchema,
  isHexColor,
  isValidIso4217,
  kamarSchema,
  lokasiSchema,
  normalizeBahasa,
  parseRows,
} from './schema'
import type { Catalog, SiteConfig } from './schema'
import type { SheetCheckResult } from './check-sheet'
import { persist, recall } from './store'

const TTL_MS = 60 * 1000

type CacheEntry = { catalog: Catalog; expiresAt: number }
let cache: CacheEntry | null = null

export function sheetId(): string {
  return process.env.SHEET_ID ?? ''
}

function toConfig(
  rows: Array<Record<string, string>>,
  skipped: Array<string>,
): SiteConfig {
  const pairs = parseRows(configRowSchema, rows, 'config', skipped)
  const map = new Map(
    pairs.map((pair) => [pair.key.trim().toLowerCase(), pair.value]),
  )
  const value = (key: string) => map.get(key) ?? ''
  const color = (key: string) => {
    const raw = value(key).trim()
    return isHexColor(raw) ? raw : ''
  }
  const currency = value('mata_uang').trim().toUpperCase()
  return {
    brand: value('brand'),
    tagline: value('tagline'),
    wa_default: value('wa_default').replace(/[^0-9]/g, ''),
    alamat_kantor: value('alamat_kantor'),
    bahasa: normalizeBahasa(value('bahasa')),
    mata_uang: isValidIso4217(currency) ? currency : 'IDR',
    warna_utama: color('warna_utama'),
    warna_aksen: color('warna_aksen'),
    judul_utama: value('judul_utama'),
    judul_kamar: value('judul_kamar'),
    judul_ketersediaan: value('judul_ketersediaan'),
    judul_kontak: value('judul_kontak'),
    teks_kontak: value('teks_kontak'),
    tagline_id: value('tagline_id'),
    tagline_en: value('tagline_en'),
    judul_utama_id: value('judul_utama_id'),
    judul_utama_en: value('judul_utama_en'),
    judul_kamar_id: value('judul_kamar_id'),
    judul_kamar_en: value('judul_kamar_en'),
    judul_ketersediaan_id: value('judul_ketersediaan_id'),
    judul_ketersediaan_en: value('judul_ketersediaan_en'),
    judul_kontak_id: value('judul_kontak_id'),
    judul_kontak_en: value('judul_kontak_en'),
    teks_kontak_id: value('teks_kontak_id'),
    teks_kontak_en: value('teks_kontak_en'),
  }
}

type RawTabs = {
  config: Array<Record<string, string>>
  lokasi: Array<Record<string, string>>
  kamar: Array<Record<string, string>>
  denah?: Array<Record<string, string>>
}

function recordsToCatalog(
  raw: RawTabs,
  source: Catalog['source'],
  skipped: Array<string>,
): Catalog {
  return {
    config: toConfig(canonicalRecords('config', raw.config), skipped),
    lokasi: parseRows(
      lokasiSchema,
      canonicalRecords('lokasi', raw.lokasi),
      'lokasi',
      skipped,
    ),
    kamar: parseRows(
      kamarSchema,
      canonicalRecords('kamar', raw.kamar),
      'kamar',
      skipped,
    ),
    denah: parseRows(
      denahRowSchema,
      canonicalRecords('denah', raw.denah ?? []),
      'denah',
      skipped,
    ),
    source,
    fetchedAt: new Date().toISOString(),
    skipped,
  }
}

/** Sample data shipped in the repo. Rendered only when SHEET_ID is unset (local
 *  dev, the CI build). Never a fallback for a failed fetch — inventing rooms is
 *  worse than an honest unavailable page. Loaded lazily so the JSON stays out of
 *  the hot server bundle. */
async function seedCatalog(skipped: Array<string>): Promise<Catalog> {
  const { default: seed } = await import('../data/snapshot.json', {
    with: { type: 'json' },
  })
  return recordsToCatalog(seed, 'seed', skipped)
}

/** The Sheet as it read at build time, inlined into the server bundle by the
 *  `build-snapshot` plugin in vite.config.ts. Null unless that build actually
 *  reached the Sheet, so the sample seed can never leak here. Last resort only:
 *  it is real data, but only as fresh as the last deploy. */
async function bakedCatalog(skipped: Array<string>): Promise<Catalog | null> {
  try {
    const { default: baked } = await import('virtual:build-snapshot')
    if (!baked) return null
    const catalog = recordsToCatalog(baked, 'cache', skipped)
    return catalog.lokasi.length > 0 ? catalog : null
  } catch {
    // No build ran this module through the plugin, so there is nothing baked.
    return null
  }
}

/** Reads the Sheet, or the seed when there is no SHEET_ID. Throws on any read
 *  failure — the caller decides what to serve instead. */
async function readCatalog(): Promise<Catalog> {
  const skipped: Array<string> = []
  const id = sheetId()
  if (!id) return seedCatalog(skipped)

  const tabs = await fetchSheetTabs(id)
  if (!tabs.config.ok) throw new Error(`config: ${tabs.config.error}`)
  if (!tabs.lokasi.ok) throw new Error(`lokasi: ${tabs.lokasi.error}`)
  // A kamar network error is an outage, not "no rooms": let the last good copy
  // stay on screen instead of silently emptying every location.
  if (!tabs.kamar.ok) throw new Error(`kamar: ${tabs.kamar.error}`)
  if (tabs.config.csv.trim() === '')
    throw new Error('the config tab is missing')

  const raw: RawTabs = {
    config: csvToRecords(tabs.config.csv),
    lokasi: csvToRecords(tabs.lokasi.csv),
    kamar: tabs.kamar.csv.trim() === '' ? [] : csvToRecords(tabs.kamar.csv),
    denah:
      tabs.denah.ok && tabs.denah.csv.trim() !== ''
        ? csvToRecords(tabs.denah.csv)
        : [],
  }
  const catalog = recordsToCatalog(raw, 'sheet', skipped)
  // An empty sheet reads the same as a broken one for a visitor, so treat it as
  // a failure and let the last good copy stay on screen.
  if (catalog.lokasi.length === 0) throw new Error('the lokasi tab is empty')
  return catalog
}

/** Live Sheet validation for /purge and scripts. Null when SHEET_ID is unset. */
export async function checkLiveSheet(): Promise<SheetCheckResult | null> {
  const id = sheetId()
  if (!id) return null
  return checkSheet(await fetchSheetTabs(id))
}

/** One fetch per tab per TTL regardless of traffic. On failure: the last
 *  in-memory copy, the persisted copy from disk, the snapshot baked at build
 *  time, then null so the route can render a friendly unavailable page. */
export async function getCatalog(): Promise<Catalog | null> {
  const now = Date.now()
  if (cache && cache.expiresAt > now) return cache.catalog

  try {
    const catalog = await readCatalog()
    cache = { catalog, expiresAt: now + TTL_MS }
    if (catalog.source === 'sheet') persist(catalog)
    return catalog
  } catch {
    // Serve the stale in-memory copy, but push the expiry out a full TTL so a
    // down Sheet is not re-hit on every request during the outage.
    if (cache) {
      cache = { catalog: cache.catalog, expiresAt: now + TTL_MS }
      return cache.catalog
    }
    // Cold instance mid-outage: pull the last good copy off disk and cache it so
    // that cost is paid once per TTL, not per request.
    const recalled = await recall()
    if (recalled) {
      cache = { catalog: recalled, expiresAt: now + TTL_MS }
      return recalled
    }
    // Nothing saved on this instance: fall back to the copy baked at deploy.
    const baked = await bakedCatalog([])
    if (baked) {
      cache = { catalog: baked, expiresAt: now + TTL_MS }
      return baked
    }
    return null
  }
}

/** Clears only the in-process cache, not the persisted last-good copy: a purge
 *  must never destroy the outage safety net. */
export function clearCatalogCache() {
  cache = null
}
