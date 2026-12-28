import {
  RouterContextProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { bareRooms, bilingual, locationOnly } from '#/test/catalogs'
import { HomeRoute } from '../index'
import type { Locale } from '#/lib/i18n/locale'
import type { Catalog } from '#/lib/schema'

function render(catalog: Catalog, locale: Locale = 'id') {
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({
      initialEntries: [locale === 'id' ? '/' : `/${locale}`],
    }),
  })
  return renderToStaticMarkup(
    <RouterContextProvider router={router}>
      <HomeRoute data={{ catalog, locale }} />
    </RouterContextProvider>,
  )
}

describe('home route', () => {
  it('renders only location cards, without rooms or availability copy, when there are no rooms', () => {
    const html = render(locationOnly)

    expect(html).not.toContain('id="kamar"')
    expect(html).not.toContain('#kamar')
    expect(html).not.toContain('Pilih kamarmu')
    expect(html).not.toContain('Lampu menyala')
    expect(html).not.toContain('Semua kamar')
    expect(html).not.toContain('Dibooking')
    expect(html).not.toContain('Terisi')
    expect(html).toContain('>Lokasi</h2>')
    expect(html).toContain('Lihat lokasi')
    expect(html).toContain('href="/locations/melati"')
  })

  it('renders bare rooms without zeros, empty photo boxes, or a missing-floor label', () => {
    const html = render(bareRooms)

    expect(html).not.toContain('viewBox="0 0 96 112"')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('m²')
    expect(html).not.toContain('Rp 0')
    expect(html).not.toContain('0 dari')
    expect(html).not.toContain('Lantai')
    expect(html).toContain('1 dari 3 tersedia')
    expect(html).toContain('Lampu menyala, kamarnya tersedia')
    expect(html).toContain('A1')
    expect(html).toContain('A2')
    expect(html).toContain('A3')
  })

  it('renders the home page in English without Indonesian UI copy', () => {
    const html = render(bilingual, 'en')

    expect(html).toContain('Choose a room')
    expect(html).toContain('Room types')
    expect(html).toContain('Available rooms')
    expect(html).toContain('View details')
    expect(html).toContain('1 room available')
    expect(html).toContain('per month')
    for (const indonesian of [
      'Pilih kamarmu',
      'kamar tersedia',
      'Lihat detail',
      'Lihat kamar',
      'dari',
      'Tersedia',
      'Dibooking',
      'Terisi',
      'Lampu menyala',
      'Ketuk jendela',
      'Harga dan ketersediaan',
      'Mulai',
      '/ bulan',
      ' di ',
    ]) {
      expect(html).not.toContain(indonesian)
    }
  })

  it('uses owner headings when filled and the defaults otherwise', () => {
    const custom = render(bilingual)
    expect(custom).toContain('>Pilih kamar</h1>')
    expect(custom).toContain('>Tipe kamar</h2>')
    expect(custom).toContain('>Kamar tersedia</h2>')

    const fallback = render(bareRooms)
    expect(fallback).toContain('>Kamar kos yang rasanya seperti pulang</h1>')
    expect(fallback).toContain('>Pilih kamarmu</h2>')
    expect(fallback).toContain('>Lampu menyala, kamarnya tersedia</h2>')
  })
})
