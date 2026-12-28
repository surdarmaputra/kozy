import {
  RouterContextProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  LocationRoute,
  locationHead,
} from '#/routes/{-$locale}/locations.$slug.index'
import { bareRooms, bigKost, bilingual, locationOnly } from '#/test/catalogs'
import type { Locale } from '#/lib/i18n/locale'
import type { Catalog } from '#/lib/schema'

function renderLocation(
  catalog: Catalog,
  locale: Locale = 'id',
  slug?: string,
): string {
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  return renderToStaticMarkup(
    <RouterContextProvider router={router}>
      <LocationRoute
        data={{ catalog, locale }}
        slug={slug ?? catalog.lokasi[0].slug}
      />
    </RouterContextProvider>,
  )
}

function headMeta(
  catalog: Catalog,
  locale: Locale = 'id',
  slug?: string,
): { title: string; description: string } {
  const result = locationHead(
    { catalog, locale },
    slug ?? catalog.lokasi[0].slug,
  )
  const meta = result.meta as unknown as Array<{
    name?: string
    property?: string
    title?: string
    content?: string
  }>
  const content = (key: string) => {
    const entry = meta.find(
      (item) => item.name === key || item.property === key,
    )
    return typeof entry?.content === 'string' ? entry.content : ''
  }
  const titleEntry = meta.find((item) => typeof item.title === 'string')
  return {
    title: titleEntry?.title ?? content('title'),
    description: content('description'),
  }
}

describe('location page without rooms', () => {
  it('renders no picker, count or availability text', () => {
    const html = renderLocation(locationOnly)
    expect(html).toContain('Kozy Melati')
    expect(html).toContain('Jl. Melati No. 1')
    expect(html).toContain('wa.me/628111222333')
    expect(html).not.toContain('Pilih kamar')
    expect(html).not.toContain('Belum ada kamar')
    expect(html).not.toContain('Kamar tersedia')
    expect(html).not.toContain('0 dari 0')
    expect(html).not.toContain('dari 0')
  })

  it('keeps availability out of the page description', () => {
    const { title, description } = headMeta(locationOnly)
    expect(title).toBe('Kozy Melati | Kamar kos di Jl. Melati No. 1')
    expect(description).not.toContain('tersedia')
    expect(description).not.toContain('0')
    expect(description).not.toContain('null')
  })
})

describe('location page with bare rooms', () => {
  it('shows no zero, null or empty-photo leftovers', () => {
    const html = renderLocation(bareRooms)
    expect(html).toContain('Kozy Melati')
    expect(html).toContain('Standard')
    expect(html).toContain('1/3 tersedia')
    expect(html).not.toContain('0 m²')
    expect(html).not.toContain('- m²')
    expect(html).not.toContain('m²')
    expect(html).not.toContain('null')
    expect(html).not.toContain('Lantai')
    expect(html).not.toContain('Rp')
    expect(html).not.toContain('Tanya kami')
    expect(html).not.toContain('Catatan')
    expect(html).not.toContain('lucide-map-pin')
    expect(html).not.toContain('lucide-zoom-in')
  })

  it('hides the address pin and the dangling title preposition', () => {
    const html = renderLocation(bareRooms)
    expect(html).not.toContain('lucide-map-pin')
    const { title } = headMeta(bareRooms)
    expect(title).toBe('Kozy Melati | Kamar kos')
  })

  it('shows the single type summary without a type selector', () => {
    const html = renderLocation(bareRooms)
    expect(html).toContain('1/3 tersedia')
    expect(html).toContain('Lihat detail')
    expect(html).not.toContain('Semua tipe')
    expect(html).not.toContain('Pilih tipe kamar')
    expect(html).not.toContain('aria-pressed')
  })

  it('names the room list instead of a floor plan', () => {
    const html = renderLocation(bareRooms)
    expect(html).toContain('daftar kamar')
    expect(html).not.toContain('denah')
    const en = renderLocation(bareRooms, 'en')
    expect(en).toContain('room list')
    expect(en).not.toContain('floor plan')
  })
})

describe('location page in English', () => {
  it('has no Indonesian UI text', () => {
    const html = renderLocation(bilingual, 'en', 'berawa')
    expect(html).toContain('Pick a room')
    expect(html).toContain('All types')
    expect(html).toContain('2/3 available')
    expect(html).toContain('Hallway')
    expect(html).toContain('Floor plan for floor 1')
    expect(html).toContain('North')
    expect(html).toContain('Home')
    expect(html).toContain('Near the beach')
    expect(html).toContain('Air conditioning')
    for (const phrase of [
      'Pilih',
      'Semua',
      'tersedia',
      'Tersedia',
      'Dibooking',
      'Terisi',
      'Lihat',
      'Tutup',
      'Catatan',
      'Harga',
      'Luas',
      'Lantai',
      'denah',
      'Di peta',
      'Buka rute',
      'Fasilitas',
      'Beranda',
      'Kamar',
      'Pintu',
      'Tangga',
      'Lorong',
      'Dekat',
    ])
      expect(html).not.toContain(phrase)
  })

  it('localizes the head title and description', () => {
    const { title, description } = headMeta(bilingual, 'en', 'berawa')
    expect(title).toBe('Kozy Berawa | Boarding house in Jl. Berawa No. 1')
    expect(description).toContain('2 rooms available at Kozy Berawa')
    expect(description).toContain('floor map')
    expect(description).not.toContain('tersedia')
  })
})

describe('location page missing WhatsApp and map data', () => {
  it('shows no chat action or ask sentence without a number', () => {
    const noWa: Catalog = {
      ...bilingual,
      config: { ...bilingual.config, wa_default: '' },
      lokasi: bilingual.lokasi.map((item) => ({ ...item, nomor_wa: '' })),
    }
    const html = renderLocation(noWa, 'id', 'berawa')
    expect(html).not.toContain('wa.me/')
    expect(html).not.toContain('Chat via WhatsApp')
    expect(html).not.toContain('Belum yakin kamar yang mana')
    expect(html).not.toContain('Kirim pesan')
    const { description } = headMeta(noWa, 'id', 'berawa')
    expect(description).not.toContain('WhatsApp')
  })

  it('shows a directions button without coordinates and hides the map otherwise', () => {
    const withUrl: Catalog = {
      ...bareRooms,
      lokasi: bareRooms.lokasi.map((item) => ({
        ...item,
        gmaps_url: 'https://maps.google.com/?q=melati',
      })),
    }
    const html = renderLocation(withUrl, 'id')
    expect(html).toContain('Di peta')
    expect(html).toContain('Buka rute di Google Maps')
    expect(html).toContain('href="https://maps.google.com/?q=melati"')
    expect(html).not.toContain('<iframe')

    const en = renderLocation(withUrl, 'en')
    expect(en).toContain('On the map')
    expect(en).toContain('Open directions in Google Maps')

    const neither = renderLocation(bareRooms, 'id')
    expect(neither).not.toContain('Di peta')
    expect(neither).not.toContain('Buka rute')
  })
})

describe('location page navigation and size', () => {
  it('says Home for one location and All locations for several', () => {
    const single = renderLocation(bareRooms, 'id')
    expect(single).toContain('Beranda')
    expect(single).not.toContain('Semua lokasi')

    const multi = renderLocation(bigKost, 'id', 'kost-1')
    expect(multi).toContain('Semua lokasi')

    const en = renderLocation(bilingual, 'en', 'berawa')
    expect(en).toContain('Home')
    expect(en).not.toContain('All locations')
  })

  it('renders every room and type for a big location', () => {
    const typeNames = [
      'Standard',
      'Deluxe',
      'Premium',
      'Suite',
      'Studio',
      'Compact',
    ]
    const manyTypes: Catalog = {
      ...bigKost,
      kamar: bigKost.kamar.map((room, index) => ({
        ...room,
        tipe: typeNames[index % typeNames.length],
      })),
    }
    const html = renderLocation(manyTypes, 'id', 'kost-1')
    for (let index = 1; index <= 40; index++)
      expect(html).toContain(`>A${index}<`)
    for (const name of typeNames) expect(html).toContain(name)
    expect(html).toContain('Pilih tipe kamar')
  })
})
