import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { refreshSheet } from '../catalog'
import { clearCatalogCache } from '../sheet'
import { __flushStore, __resetStore } from '../store'
import { purgeCopyText, purgeText } from '../i18n/purge'
import { PurgePage } from '#/routes/purge'
import type { PurgeDiagnostics, PurgeResult } from '../catalog'

async function renderPurge(result: PurgeResult): Promise<string> {
  const routeTree = createRootRoute({
    component: () => <PurgePage result={result} />,
  })
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ['/'] }),
    isServer: true,
  })
  await router.load()
  return renderToStaticMarkup(<RouterProvider router={router} />)
}

const ok = (body: string) => () => new Response(body, { status: 200 })

function gvizFetch(handlers: Record<string, () => Response>) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = new URL(String(input))
    const tab = url.searchParams.get('sheet') ?? ''
    const handler = handlers[tab] as (() => Response) | undefined
    return handler ? handler() : new Response('', { status: 200 })
  })
}

const ENV_KEYS = [
  'PURGE_SECRET',
  'SHEET_ID',
  'CACHE_DIR',
  'VERCEL',
  'NETLIFY',
  'AWS_LAMBDA_FUNCTION_NAME',
] as const

describe('refreshSheet', () => {
  let dir: string
  let saved: Record<string, string | undefined>

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'kozy-purge-'))
    saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))
    for (const key of ENV_KEYS) delete process.env[key]
    process.env.CACHE_DIR = dir
    clearCatalogCache()
    __resetStore()
  })

  afterEach(async () => {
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

  it('returns no diagnostics and never reads the Sheet for a wrong secret', async () => {
    process.env.PURGE_SECRET = 'top-secret'
    process.env.SHEET_ID = 'sheet'
    const fetchMock = vi.fn(() => Promise.reject(new Error('must not run')))
    vi.stubGlobal('fetch', fetchMock)

    const result = await refreshSheet('wrong')

    expect(result).toEqual({ status: 'forbidden' })
    expect(result.diagnostics).toBeUndefined()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns no diagnostics and never reads the Sheet when PURGE_SECRET is empty', async () => {
    process.env.SHEET_ID = 'sheet'
    const fetchMock = vi.fn(() => Promise.reject(new Error('must not run')))
    vi.stubGlobal('fetch', fetchMock)

    const result = await refreshSheet('anything')

    expect(result).toEqual({ status: 'disabled' })
    expect(result.diagnostics).toBeUndefined()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('refreshes and returns all ten problems as codes and data', async () => {
    process.env.PURGE_SECRET = 'top-secret'
    process.env.SHEET_ID = 'sheet'
    const config = [
      'key,value',
      'brand,Kozy',
      'wa_default,6200000000001',
      'bahasa,id',
      'mata_uang,IDR',
    ].join('\n')
    const lokasi = [
      'slug,nama,alamat,aktif',
      'melati,Kos Melati,Jl. Contoh,TRUE',
    ].join('\n')
    const badRooms = Array.from(
      { length: 10 },
      (_, index) =>
        `A${index + 1},bad-${index + 1},1,12,Standard,1500000,kosong,Kasur,,,TRUE`,
    )
    const kamar = [
      'kode,lokasi_slug,lantai,luas_m2,tipe,harga_bulanan,status,fasilitas,foto_urls,catatan,aktif',
      ...badRooms,
    ].join('\n')
    const denah = [
      'lokasi_slug,lantai,baris,sel,arah',
      'melati,1,1,"A1, .",utara',
    ].join('\n')
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(config),
        lokasi: ok(lokasi),
        kamar: ok(kamar),
        denah: ok(denah),
      }),
    )

    const result = await refreshSheet('top-secret')

    expect(result.status).toBe('updated')
    expect(result.diagnostics).toMatchObject({
      source: 'sheet',
      lokasi: 1,
      kamar: 10,
      bahasa: 'id',
      mata_uang: 'IDR',
      notes: [],
    })
    expect(result.diagnostics?.problems).toHaveLength(10)
    expect(result.diagnostics?.problems[0]).toEqual({
      tab: 'kamar',
      row: 2,
      column: 'lokasi_slug',
      code: 'unknown_lokasi_slug',
      value: 'bad-1',
    })
    expect(JSON.stringify(result)).not.toContain('top-secret')

    const copy = purgeCopyText(result.diagnostics as PurgeDiagnostics, 'id')
    for (let index = 1; index <= 10; index += 1) {
      expect(copy).toContain(`bad-${index}`)
    }
    expect(copy).toContain('10. kamar baris 11:')
    expect(copy).not.toContain('top-secret')

    const html = await renderPurge(result)
    for (let index = 1; index <= 10; index += 1) {
      expect(html).toContain(`bad-${index}`)
    }
    expect(html.match(/<li/g)).toHaveLength(10)
    expect(html).toContain('Google Sheet (langsung)')
    expect(html).toContain('Salin hasil')
  })
})

describe('purge page text', () => {
  const noProblems: PurgeResult = {
    status: 'updated',
    diagnostics: {
      source: 'sheet',
      lokasi: 2,
      kamar: 5,
      bahasa: 'en',
      mata_uang: 'USD',
      problems: [],
      notes: [{ tab: 'floor_plan', code: 'optional_tab_missing' }],
    },
  }

  it('keeps the exact source labels the setup guides search for', () => {
    expect(purgeText.id.sourceLabel.sheet).toBe('Google Sheet (langsung)')
    expect(purgeText.en.sourceLabel.sheet).toBe('Google Sheet (live)')
  })

  it('renders the English page, optional notes and no-problem line', async () => {
    const html = await renderPurge(noProblems)
    expect(html).toContain('No problems found in the Sheet')
    expect(html).toContain('Google Sheet (live)')
    expect(html).toContain('Optional')
    expect(html).toContain('floor_plan: tab not found, skipped (optional).')
    expect(html).toContain('Copy result')
    expect(html).toContain('English')
    expect(html).toContain('USD')
    expect(html).not.toContain('Tidak ada masalah')
  })

  it('renders the Indonesian page and keeps notes apart as optional', async () => {
    const result: PurgeResult = {
      status: 'updated',
      diagnostics: {
        source: 'cache',
        lokasi: 1,
        kamar: 0,
        bahasa: 'id',
        mata_uang: 'IDR',
        problems: [],
        notes: [{ tab: 'kamar', code: 'optional_tab_missing' }],
      },
    }
    const html = await renderPurge(result)
    expect(html).toContain('Tidak ada masalah di Sheet')
    expect(html).toContain('Tidak wajib')
    expect(html).toContain('kamar: tab tidak ditemukan, dilewati (opsional).')
    expect(html).toContain('Salin hasil')
    expect(html).toContain('Salinan tersimpan, Sheet tidak terjangkau')
  })

  it('copies every problem with its number and optional notes', () => {
    const diagnostics: PurgeDiagnostics = {
      source: 'sheet',
      lokasi: 1,
      kamar: 1,
      bahasa: 'id',
      mata_uang: 'IDR',
      problems: [
        {
          tab: 'kamar',
          row: 2,
          column: 'lokasi_slug',
          code: 'unknown_lokasi_slug',
          value: 'cangu',
        },
      ],
      notes: [{ tab: 'denah', code: 'optional_tab_missing' }],
    }
    const copy = purgeCopyText(diagnostics, 'id')
    expect(copy).toContain(
      '1. kamar baris 2: lokasi_slug "cangu" tidak ada di tab lokasi. Samakan dengan kolom slug.',
    )
    expect(copy).toContain('Tidak wajib')
    expect(copy).toContain('denah: tab tidak ditemukan, dilewati (opsional).')
  })

  it('keeps visible purge copy free of em-dashes in both languages', () => {
    for (const locale of ['id', 'en'] as const) {
      const text = purgeText[locale]
      const strings = JSON.stringify(text, (_key, value) =>
        typeof value === 'function' ? value(2, 5) : value,
      )
      expect(strings).not.toContain('—')
    }
  })
})
