import {
  RouterContextProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BuildingWindows } from '#/components/building-windows'
import { kamarSchema, lokasiSchema, parseRows } from '#/lib/schema'
import type { Catalog } from '#/lib/schema'

type Row = Record<string, string>

const canggu: Row = { slug: 'canggu', nama: 'Kozy Canggu', alamat: 'Canggu' }

function room(kode: string, lantai: string, status: string, extra: Row = {}) {
  return {
    kode,
    lokasi_slug: 'canggu',
    lantai,
    status,
    harga_bulanan: 'Rp 1.250.000',
    ...extra,
  }
}

function render(kamar: Array<Row>, lokasi: Array<Row> = [canggu]) {
  const skipped: Array<string> = []
  const catalog: Catalog = {
    config: { brand: 'Kozy', tagline: '', wa_default: '', alamat_kantor: '' },
    lokasi: parseRows(lokasiSchema, lokasi, 'lokasi', skipped),
    kamar: parseRows(kamarSchema, kamar, 'kamar', skipped),
    source: 'seed',
    fetchedAt: '',
    skipped,
  }
  expect(skipped).toEqual([])

  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory(),
  })
  return renderToStaticMarkup(
    <RouterContextProvider router={router}>
      <BuildingWindows catalog={catalog} />
    </RouterContextProvider>,
  )
}

const buttonsIn = (html: string) => html.match(/<button.*?<\/button>/g) ?? []

describe('BuildingWindows', () => {
  it('makes only available rooms buttons and names the status of the rest', () => {
    const html = render([
      room('A1', '1', ' KOSONG '),
      room('A2', '1', 'dibooking'),
      room('A3', '1', 'terisi'),
      room('A4', '1', 'rusak'),
    ])

    const buttons = buttonsIn(html)
    expect(buttons).toHaveLength(1)
    expect(buttons[0]).toContain('Lihat detail kamar A1')
    expect(html).toMatch(/A2<span class="sr-only">, Dibooking</)
    expect(html).toMatch(/A3<span class="sr-only">, Terisi</)
    expect(html).toMatch(/A4<span class="sr-only">, Terisi</)
  })

  it('leaves inactive rooms and locations out', () => {
    const html = render(
      [room('A1', '1', 'kosong'), room('A2', '1', 'kosong', { aktif: 'no' })],
      [canggu, { slug: 'sanur', nama: 'Kozy Sanur', aktif: 'FALSE' }],
    )

    expect(buttonsIn(html)).toHaveLength(1)
    expect(html).not.toContain('Kozy Sanur')
  })

  it('stacks floors from top to bottom', () => {
    const html = render([
      room('A1', '1', 'kosong'),
      room('C1', '3', 'kosong'),
      room('B1', '2', 'terisi'),
    ])

    const floors = [...html.matchAll(/aria-label="Lantai (\d+)"/g)]
    expect(floors.map((match) => match[1])).toEqual(['3', '2', '1'])
  })

  it('counts rooms, quotes the lowest price and links to the location', () => {
    const html = render([
      room('A1', '1', 'kosong'),
      room('A2', '1', 'kosong', { harga_bulanan: '1500000' }),
      room('A3', '1', 'terisi'),
    ])

    expect(html).toContain('Lampu menyala, kamarnya tersedia')
    expect(html).toMatch(
      /2 dari 3 tersedia, mulai <span[^>]*>Rp 1\.250\.000<\/span>/,
    )
    expect(html).toContain('href="/locations/canggu"')
  })

  it('says every room is taken when none is available or held', () => {
    const html = render([room('A1', '1', 'terisi')])

    expect(html).toContain('Semua kamar sedang terisi')
    expect(html).toContain('Tanya lewat WhatsApp kapan ada kamar yang kosong.')
    expect(html).not.toContain('Lampu menyala')
    expect(buttonsIn(html)).toHaveLength(0)
  })

  it('does not call a held room taken', () => {
    const html = render([
      room('A1', '1', 'terisi'),
      room('A2', '1', 'dibooking'),
    ])

    expect(html).toContain('Semua kamar belum tersedia')
    expect(html).not.toContain('Semua kamar sedang terisi')
  })

  it('hides the price when no room has one', () => {
    const html = render([room('A1', '1', 'kosong', { harga_bulanan: '' })])

    expect(html).toContain('1 dari 1 tersedia</p>')
    expect(html).not.toContain('mulai')
    expect(html).not.toMatch(/Rp\s*0/)
    expect(buttonsIn(html)[0]).toContain(
      'Lihat detail kamar A1 · Standard · Tersedia',
    )
    expect(html).not.toContain('Tanya kami')
  })

  it('shows only the base of a location without rooms', () => {
    const html = render(
      [room('A1', '1', 'kosong')],
      [canggu, { slug: 'sanur', nama: 'Kozy Sanur' }],
    )

    expect(html).toContain('Kozy Sanur')
    expect(html).toContain('href="/locations/sanur"')
    expect(html.match(/aria-label="Lantai/g)).toHaveLength(1)
    expect(html).not.toContain('0 dari 0')
  })
})
