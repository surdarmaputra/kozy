import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RoomTypeCard } from '#/components/room-type-card'
import { kamarSchema, lokasiSchema, parseRows } from '#/lib/schema'
import { homeTypesFor } from '#/lib/select'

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

function render(...rooms: Array<Partial<typeof room>>) {
  const skipped: Array<string> = []
  const items = homeTypesFor({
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
  })
  expect(skipped).toEqual([])
  return renderToStaticMarkup(
    <RoomTypeCard
      item={items[0]}
      fallbackNumber="6281111111111"
      onShowDetail={() => undefined}
      featured={false}
    />,
  )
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
})
