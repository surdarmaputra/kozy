import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RoomTypeCard } from '#/components/room-type-card'
import { SiteProvider } from '#/components/site-provider'
import { localizeCatalog } from '#/lib/localize'
import { kamarSchema, lokasiSchema, parseRows } from '#/lib/schema'
import { homeTypesFor } from '#/lib/select'
import type { Locale } from '#/lib/i18n/locale'
import type { Catalog } from '#/lib/schema'

const room = {
  kode: 'A1',
  lokasi_slug: 'dalung',
  lantai: '1',
  luas_m2: '12',
  tipe: 'Standard',
  harga_bulanan: 'Rp 1.250.000',
  status: 'kosong',
  fasilitas:
    'Kasur 120x200, Lemari, Meja kerja, Kursi, AC, Kipas angin, Kamar mandi dalam, Balkon',
  foto_urls: '',
  catatan: '',
  aktif: 'TRUE',
}

function renderWith(
  rooms: Array<Record<string, string>>,
  options: { fallbackNumber?: string; locale?: Locale } = {},
) {
  const { fallbackNumber = '6281111111111', locale = 'id' } = options
  const skipped: Array<string> = []
  const catalog: Catalog = {
    config: {
      brand: 'Kozy',
      tagline: '',
      wa_default: '6281111111111',
      alamat_kantor: '',
    },
    lokasi: parseRows(
      lokasiSchema,
      [{ slug: 'dalung', nama: 'Kozy Dalung', aktif: 'TRUE' }],
      'lokasi',
      skipped,
    ),
    kamar: parseRows(
      kamarSchema,
      rooms.map((override) => ({ ...room, ...override })),
      'kamar',
      skipped,
    ),
    denah: [],
    skipped,
    fetchedAt: '',
    source: 'seed',
  }
  expect(skipped).toEqual([])
  const localized = localizeCatalog(catalog, locale)
  const items = homeTypesFor(localized)
  return renderToStaticMarkup(
    <SiteProvider catalog={localized} locale={locale}>
      <RoomTypeCard
        item={items[0]}
        fallbackNumber={fallbackNumber}
        onShowDetail={() => undefined}
        featured={false}
      />
    </SiteProvider>,
  )
}

function render(...rooms: Array<Record<string, string>>) {
  return renderWith(rooms)
}

function waMessage(html: string) {
  const href = /href="(https:\/\/wa\.me\/[^"]+)"/.exec(html)?.[1] ?? ''
  const url = new URL(href)
  return { number: url.pathname, text: url.searchParams.get('text') }
}

describe('RoomTypeCard', () => {
  it('carries type, location and the listed price into WhatsApp', () => {
    const html = render(
      { kode: 'A1', harga_bulanan: '1100000', status: 'terisi' },
      { kode: 'A2' },
    )
    const { number, text } = waMessage(html)
    expect(number).toBe('/6281111111111')
    expect(text).toContain('Standard')
    expect(text).toContain('Kozy Dalung')
    expect(text).toContain('Rp 1.250.000')
    expect(html).toContain('Rp 1.250.000')
    expect(html).toContain('1 kamar tersedia')
  })

  it('lists the size and three facilities, without the basic furniture', () => {
    expect(render({})).toContain(
      '12 m², AC, kipas angin, kamar mandi dalam</p>',
    )
  })

  it('says Penuh when no room is available', () => {
    const html = render({ status: 'terisi' })
    expect(html).toContain('Penuh')
    expect(html).not.toContain('tersedia</p>')
  })

  it('hides a missing price and size', () => {
    const html = render({ harga_bulanan: '', luas_m2: '' })
    expect(html).not.toContain('Rp 0')
    expect(html).not.toContain('per bulan<')
    expect(html).not.toContain('m²')
  })

  it('leaves out the facts line when size and facilities are missing', () => {
    const html = renderWith([{ harga_bulanan: '', luas_m2: '', fasilitas: '' }])
    expect(html).not.toContain('m²')
    expect(html).not.toContain('mt-2.5 text-[1rem]')
  })

  it('hides the chat button when no WhatsApp number is set', () => {
    const html = renderWith([{}], { fallbackNumber: '' })

    expect(html).not.toContain('wa.me')
    expect(html).not.toContain('Chat via WhatsApp')
    expect(html).toContain('Lihat detail')
  })

  it('drops the photo box and shows the availability tag inline without a photo', () => {
    const html = renderWith([{ foto_urls: '' }])

    expect(html).not.toContain('<img')
    expect(html).not.toContain('viewBox="0 0 96 112"')
    expect(html).not.toContain('absolute bottom-3.5')
    expect(html).toContain('1 kamar tersedia')
  })

  it('lays the availability tag over the photo when there is one', () => {
    const html = renderWith([{ foto_urls: 'https://example.com/room.jpg' }])

    expect(html).toContain('src="https://example.com/room.jpg"')
    expect(html).toContain('absolute bottom-3.5 left-3.5')
  })

  it('renders its copy and WhatsApp message in English', () => {
    const html = renderWith(
      [
        {
          tipe_en: 'Standard Room',
          fasilitas_en: 'Bed, Wardrobe, AC',
          foto_urls: 'https://example.com/room.jpg',
        },
      ],
      { locale: 'en' },
    )

    expect(html).toContain('Standard Room')
    expect(html).toContain('12 m², AC')
    expect(html).not.toContain('Bed')
    expect(html).not.toContain('Wardrobe')
    expect(html).toContain('1 room available')
    expect(html).toContain('per month')
    expect(html).toContain('View details')
    expect(html).toContain('Room Standard Room at Kozy Dalung')
    const { text } = waMessage(html)
    expect(text).toContain('Standard Room')
    expect(text).toContain('per month')
    expect(text).toContain('Are any still available?')
    expect(html).not.toContain('kamar tersedia')
    expect(html).not.toContain('per bulan')
    expect(html).not.toContain('Lihat detail')
  })
})
