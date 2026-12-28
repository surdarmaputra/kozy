import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { kamarSchema, lokasiSchema, parseRows } from '../schema'
import { checkLiveSheet, clearCatalogCache, getCatalog } from '../sheet'
import { __flushStore, __resetStore } from '../store'
import type { Catalog } from '../schema'

function savedCatalog(): Catalog {
  const skipped: Array<string> = []
  return {
    config: { brand: 'Kozy', tagline: '', wa_default: '', alamat_kantor: '' },
    lokasi: parseRows(
      lokasiSchema,
      [{ slug: 'seturan', nama: 'Kozy Seturan', aktif: 'TRUE' }],
      'lokasi',
      skipped,
    ),
    kamar: parseRows(
      kamarSchema,
      [
        {
          kode: 'S1',
          lokasi_slug: 'seturan',
          lantai: '1',
          tipe: 'Standard',
          harga_bulanan: '1250000',
          status: 'kosong',
          aktif: 'TRUE',
        },
      ],
      'kamar',
      skipped,
    ),
    denah: [],
    source: 'sheet',
    fetchedAt: '2026-01-01T00:00:00.000Z',
    skipped,
  }
}

const INDO_CONFIG = [
  'key,value',
  'brand,Kozy',
  'tagline,Kamar nyaman',
  'wa_default,628123456789',
  'alamat_kantor,Jl. Contoh',
  'bahasa,id',
  'mata_uang,IDR',
  'warna_utama,#112233',
  'warna_aksen,#ffaa00',
  'judul_utama,Pilih kamar',
  'teks_kontak,Tanya kami',
].join('\n')

const INDO_LOKASI = [
  'slug,nama,alamat,lat,lng,deskripsi,fasilitas,nomor_wa,foto_urls,aktif',
  'melati,Kos Melati,Jl. Contoh,-8.6478,115.138,Dekat pantai,"Wi-Fi, AC",628123456789,,TRUE',
].join('\n')

const INDO_KAMAR = [
  'kode,lokasi_slug,lantai,luas_m2,tipe,harga_bulanan,status,fasilitas,foto_urls,catatan,aktif',
  'A1,melati,1,12,Standard,"Rp 1.250.000",kosong,"AC, Kasur",,Dekat pintu,TRUE',
].join('\n')

const INDO_DENAH = [
  'lokasi_slug,lantai,baris,sel,arah',
  'melati,1,1,"pintu, A1, lorong, .",utara',
].join('\n')

const ENG_CONFIG = [
  'key,value',
  'brand,Kozy',
  'tagline,Kamar nyaman',
  'whatsapp,628123456789',
  'office_address,Jl. Contoh',
  'main_language,id',
  'currency,IDR',
  'main_color,#112233',
  'accent_color,#ffaa00',
  'headline,Pilih kamar',
  'contact_text,Tanya kami',
].join('\n')

const ENG_LOKASI = [
  'slug,name,address,lat,lng,description,facilities,whatsapp,photo_urls,active',
  'melati,Kos Melati,Jl. Contoh,-8.6478,115.138,Dekat pantai,"Wi-Fi, AC",628123456789,,TRUE',
].join('\n')

const ENG_KAMAR = [
  'code,location_slug,floor,size_m2,type,monthly_price,status,facilities,photo_urls,notes,active',
  'A1,melati,1,12,Standard,"Rp 1.250.000",available,"AC, Kasur",,Dekat pintu,TRUE',
].join('\n')

const ENG_DENAH = [
  'location_slug,floor,row,cells,direction',
  'melati,1,1,"door, A1, corridor, .",north',
].join('\n')

const ok = (body: string) => () => new Response(body, { status: 200 })
const fail =
  (status: number, body = '') =>
  () =>
    new Response(body, { status })

function gvizFetch(handlers: Record<string, () => Response>) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = new URL(String(input))
    const tab = url.searchParams.get('sheet') ?? ''
    const handler = handlers[tab] as (() => Response) | undefined
    return handler ? handler() : new Response('', { status: 200 })
  })
}

const ENV_KEYS = [
  'SHEET_ID',
  'CACHE_DIR',
  'VERCEL',
  'NETLIFY',
  'AWS_LAMBDA_FUNCTION_NAME',
] as const

describe('getCatalog', () => {
  let dir: string
  let saved: Record<string, string | undefined>

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'kozy-sheet-'))
    saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))
    for (const key of ENV_KEYS) delete process.env[key]
    process.env.CACHE_DIR = dir
    clearCatalogCache()
    __resetStore()
  })

  afterEach(async () => {
    // A persist() started by this test writes to the CACHE_DIR active when the
    // flush runs; settle it before removing the dir or the next test's dir.
    await __flushStore()
    rmSync(dir, { recursive: true, force: true })
    for (const key of ENV_KEYS) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
    vi.unstubAllGlobals()
    clearCatalogCache()
    __resetStore()
  })

  it('parses the committed Indonesian sample the same way as before', async () => {
    const catalog = await getCatalog()
    expect(catalog?.source).toBe('seed')
    expect(catalog?.config).toMatchObject({
      brand: 'Kozy Bali',
      wa_default: '6280000000000',
      bahasa: 'id',
      mata_uang: 'IDR',
    })
    expect(catalog?.lokasi.map((lokasi) => lokasi.slug)).toEqual([
      'canggu',
      'sanur',
    ])
    expect(catalog?.lokasi[0]).toMatchObject({
      nama: 'Kozy Canggu',
      lat: -8.6478,
      lng: 115.1385,
    })
    expect(catalog?.kamar).toHaveLength(27)
    expect(catalog?.kamar[0]).toMatchObject({
      kode: 'A1',
      lokasi_slug: 'canggu',
      lantai: 1,
      luas_m2: 12,
      tipe: 'Standard',
      harga_bulanan: 1250000,
      status: 'kosong',
    })
    expect(catalog?.denah).toHaveLength(7)
    expect(catalog?.skipped).toEqual([])
  })

  it('returns null when the Sheet fails and nothing has been saved', async () => {
    process.env.SHEET_ID = 'broken'
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('network down'))),
    )
    expect(await getCatalog()).toBeNull()
  })

  it('asks gviz for the header row explicitly', async () => {
    process.env.SHEET_ID = 'sheet'
    const urls: Array<string> = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL | Request) => {
        urls.push(String(input))
        return new Response('slug,nama,aktif\n', { status: 200 })
      }),
    )
    await getCatalog()
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) expect(url).toContain('headers=1')
  })

  it('serves the last saved copy while the Sheet is unreachable', async () => {
    process.env.SHEET_ID = 'broken'
    writeFileSync(join(dir, 'catalog.json'), JSON.stringify(savedCatalog()))
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('network down'))),
    )
    const catalog = await getCatalog()
    expect(catalog?.source).toBe('cache')
    expect(catalog?.lokasi[0].slug).toBe('seturan')
  })

  it('returns site data with no rooms when the kamar tab is missing', async () => {
    process.env.SHEET_ID = 'sheet'
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(INDO_CONFIG),
        lokasi: ok(INDO_LOKASI),
        // gviz answers an unknown tab with HTTP 200 and the first tab.
        kamar: ok(INDO_CONFIG),
        denah: ok(INDO_DENAH),
      }),
    )
    const catalog = await getCatalog()
    expect(catalog?.source).toBe('sheet')
    expect(catalog?.lokasi.map((lokasi) => lokasi.slug)).toEqual(['melati'])
    expect(catalog?.kamar).toEqual([])
    expect(catalog?.skipped).toEqual([])
  })

  it('serves the last good copy when kamar answers HTTP 500', async () => {
    process.env.SHEET_ID = 'broken'
    writeFileSync(join(dir, 'catalog.json'), JSON.stringify(savedCatalog()))
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(INDO_CONFIG),
        lokasi: ok(INDO_LOKASI),
        kamar: fail(500),
        denah: ok(INDO_DENAH),
      }),
    )
    const catalog = await getCatalog()
    expect(catalog?.source).toBe('cache')
    expect(catalog?.kamar.map((room) => room.kode)).toEqual(['S1'])
  })

  it('serves the last good copy when kamar answers with an HTML page', async () => {
    process.env.SHEET_ID = 'broken'
    writeFileSync(join(dir, 'catalog.json'), JSON.stringify(savedCatalog()))
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(INDO_CONFIG),
        lokasi: ok(INDO_LOKASI),
        kamar: ok('<!DOCTYPE html><html><body>Sign in</body></html>'),
        denah: ok(INDO_DENAH),
      }),
    )
    const catalog = await getCatalog()
    expect(catalog?.source).toBe('cache')
    expect(catalog?.kamar.map((room) => room.kode)).toEqual(['S1'])
  })

  it('parses the same kost written in English to an equal catalogue', async () => {
    process.env.SHEET_ID = 'sheet'
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(INDO_CONFIG),
        lokasi: ok(INDO_LOKASI),
        kamar: ok(INDO_KAMAR),
        denah: ok(INDO_DENAH),
      }),
    )
    const indo = await getCatalog()
    clearCatalogCache()
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(ENG_CONFIG),
        // Unknown Indonesian tab names fall back to the first tab.
        lokasi: ok(ENG_CONFIG),
        kamar: ok(ENG_CONFIG),
        denah: ok(ENG_CONFIG),
        locations: ok(ENG_LOKASI),
        rooms: ok(ENG_KAMAR),
        floor_plan: ok(ENG_DENAH),
      }),
    )
    const english = await getCatalog()
    expect(english?.source).toBe('sheet')
    expect(english?.skipped).toEqual([])
    expect(english?.config).toEqual(indo?.config)
    expect(english?.lokasi).toEqual(indo?.lokasi)
    expect(english?.kamar).toEqual(indo?.kamar)
    expect(english?.denah).toEqual(indo?.denah)
  })
})

describe('checkLiveSheet', () => {
  let saved: Record<string, string | undefined>

  beforeEach(() => {
    saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))
    for (const key of ENV_KEYS) delete process.env[key]
  })

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
    vi.unstubAllGlobals()
  })

  it('returns null when SHEET_ID is unset', async () => {
    expect(await checkLiveSheet()).toBeNull()
  })

  it('returns the check result for the live sheet when SHEET_ID is set', async () => {
    process.env.SHEET_ID = 'sheet'
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(INDO_CONFIG),
        lokasi: ok(INDO_LOKASI),
        kamar: ok(INDO_KAMAR),
        denah: ok(INDO_DENAH),
      }),
    )
    const result = await checkLiveSheet()
    expect(result?.errors).toEqual([])
    expect(result?.counts).toEqual({ lokasi: 1, kamar: 1, denah: 1 })
  })
})
