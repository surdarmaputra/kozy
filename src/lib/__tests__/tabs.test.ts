import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchSheetTabs } from '../tabs'

const ok = (body: string) => () => new Response(body, { status: 200 })

function gvizFetch(
  handlers: Record<string, () => Response>,
  urls?: Array<string>,
) {
  return vi.fn(async (input: string | URL | Request) => {
    const raw = String(input)
    urls?.push(raw)
    const url = new URL(raw)
    const tab = url.searchParams.get('sheet') ?? ''
    const handler = handlers[tab] as (() => Response) | undefined
    return handler ? handler() : new Response('', { status: 200 })
  })
}

describe('fetchSheetTabs', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetches the Indonesian tabs and recognises each by its headers', async () => {
    const urls: Array<string> = []
    const fetchMock = gvizFetch(
      {
        config: ok('key,value\nbrand,Kozy\n'),
        lokasi: ok('slug,nama\nmelati,Kos Melati\n'),
        kamar: ok('kode,lokasi_slug,status\nA1,melati,kosong\n'),
        denah: ok('lokasi_slug,lantai,baris,sel,arah\nmelati,1,1,A1,utara\n'),
      },
      urls,
    )
    vi.stubGlobal('fetch', fetchMock)

    const tabs = await fetchSheetTabs('sheet-id')

    expect(tabs.config).toEqual({ ok: true, csv: 'key,value\nbrand,Kozy\n' })
    expect(tabs.lokasi).toEqual({
      ok: true,
      csv: 'slug,nama\nmelati,Kos Melati\n',
    })
    expect(tabs.kamar).toEqual({
      ok: true,
      csv: 'kode,lokasi_slug,status\nA1,melati,kosong\n',
    })
    expect(tabs.denah).toEqual({
      ok: true,
      csv: 'lokasi_slug,lantai,baris,sel,arah\nmelati,1,1,A1,utara\n',
    })
    expect(fetchMock).toHaveBeenCalledTimes(4)
    for (const raw of urls) {
      const url = new URL(raw)
      expect(url.pathname).toBe('/spreadsheets/d/sheet-id/gviz/tq')
      expect(url.searchParams.get('headers')).toBe('1')
      expect(url.searchParams.get('tqx')).toBe('out:csv')
    }
  })

  it('treats an unrecognised kamar or denah tab as absent, not an error', async () => {
    const configCsv = 'key,value\nbrand,Kozy\n'
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok(configCsv),
        lokasi: ok('slug,nama\nmelati,Kos Melati\n'),
        kamar: ok(configCsv),
        denah: ok(configCsv),
      }),
    )

    const tabs = await fetchSheetTabs('sheet-id')

    expect(tabs.kamar).toEqual({ ok: true, csv: '' })
    expect(tabs.denah).toEqual({ ok: true, csv: '' })
  })

  it('falls back to the English tabs when lokasi is not recognised', async () => {
    const configCsv = 'key,value\nbrand,Kozy\n'
    const urls: Array<string> = []
    vi.stubGlobal(
      'fetch',
      gvizFetch(
        {
          config: ok(configCsv),
          lokasi: ok(configCsv),
          kamar: ok(configCsv),
          denah: ok(configCsv),
          locations: ok('slug,name,active\nmelati,Kos Melati,TRUE\n'),
          rooms: ok('code,location_slug,status\nA1,melati,available\n'),
          floor_plan: ok(
            'location_slug,floor,row,cells,direction\nmelati,1,1,A1,north\n',
          ),
        },
        urls,
      ),
    )

    const tabs = await fetchSheetTabs('sheet-id')

    expect(tabs.config).toEqual({ ok: true, csv: configCsv })
    expect(tabs.lokasi).toEqual({
      ok: true,
      csv: 'slug,name,active\nmelati,Kos Melati,TRUE\n',
    })
    expect(tabs.kamar).toEqual({
      ok: true,
      csv: 'code,location_slug,status\nA1,melati,available\n',
    })
    expect(tabs.denah).toEqual({
      ok: true,
      csv: 'location_slug,floor,row,cells,direction\nmelati,1,1,A1,north\n',
    })
    const requested = urls.map((raw) => new URL(raw).searchParams.get('sheet'))
    expect(requested).toEqual(
      expect.arrayContaining([
        'config',
        'lokasi',
        'kamar',
        'denah',
        'locations',
        'rooms',
        'floor_plan',
      ]),
    )
  })

  it('recognises headers that carry the optional marker', async () => {
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok('key,value (opsional)\nbrand,Kozy\n'),
        lokasi: ok('slug,name (optional)\nmelati,Kos Melati\n'),
        kamar: ok('code (optional),location_slug,status\nA1,melati,kosong\n'),
        denah: ok('location_slug,floor,row,cells,direction\nmelati,1,1,A1,n\n'),
      }),
    )

    const tabs = await fetchSheetTabs('sheet-id')

    expect(tabs.config.ok && tabs.config.csv).toContain('brand,Kozy')
    expect(tabs.lokasi.ok && tabs.lokasi.csv).toContain('melati')
    expect(tabs.kamar.ok && tabs.kamar.csv).toContain('A1')
    expect(tabs.denah.ok && tabs.denah.csv).toContain('melati')
  })

  it('records network, non-2xx and HTML failures as errors', async () => {
    vi.stubGlobal(
      'fetch',
      gvizFetch({
        config: ok('key,value\nwa_default,1\n'),
        lokasi: ok('slug,nama\nx,X\n'),
        kamar: () => new Response('oops', { status: 500 }),
        denah: ok('<!DOCTYPE html><html></html>'),
      }),
    )

    const tabs = await fetchSheetTabs('sheet-id')

    expect(tabs.kamar).toEqual({ ok: false, error: 'HTTP 500' })
    expect(tabs.denah).toEqual({
      ok: false,
      error: 'Google returned an HTML page instead of CSV',
    })
  })

  it('records a thrown fetch as an error on every tab', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('network down'))),
    )

    const tabs = await fetchSheetTabs('sheet-id')

    expect(tabs.config.ok).toBe(false)
    if (!tabs.config.ok) expect(tabs.config.error).toContain('fetch failed')
    expect(tabs.lokasi.ok).toBe(false)
    expect(tabs.kamar.ok).toBe(false)
    expect(tabs.denah.ok).toBe(false)
  })
})
