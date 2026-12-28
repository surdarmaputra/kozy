import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RoomMap } from '#/components/room-map'
import { denahRowSchema, kamarSchema } from '#/lib/schema'
import { floorPlansFor } from '#/lib/select'
import type { Catalog } from '#/lib/schema'

const kamar = [
  { kode: 'B1', status: 'kosong', catatan: 'Menghadap taman' },
  { kode: 'B2', status: 'dibooking', catatan: '' },
  { kode: 'B3', status: 'dibooking', catatan: 'Ditahan sampai Jumat' },
  { kode: 'B4', status: 'terisi', catatan: '', harga_bulanan: '' },
].map((room) =>
  kamarSchema.parse({
    lokasi_slug: 'dalung',
    lantai: '2',
    harga_bulanan: 'Rp 1.850.000',
    ...room,
  }),
)

const catalog: Catalog = {
  config: { brand: 'Kozy', tagline: '', wa_default: '', alamat_kantor: '' },
  lokasi: [],
  kamar,
  denah: [
    denahRowSchema.parse({
      lokasi_slug: 'dalung',
      lantai: '2',
      baris: '1',
      sel: 'B1, B2, B3, B4',
    }),
  ],
  source: 'sheet',
  fetchedAt: '',
  skipped: [],
}

function render(highlight?: string) {
  return renderToStaticMarkup(
    <RoomMap
      rooms={kamar}
      plans={floorPlansFor(catalog, 'dalung')}
      highlight={highlight}
      onSelectRoom={() => {}}
    />,
  )
}

/** The whole `<button>` drawn for a room, found by its visible code. */
function tile(html: string, kode: string): string {
  const match = html
    .match(/<button.*?<\/button>/gs)
    ?.find((button) => button.includes(`>${kode}</span>`))
  if (!match) throw new Error(`no tile for ${kode}`)
  return match
}

function noteIcon(html: string): string | undefined {
  return html.match(/<svg[^>]*lucide-sticky-note[^>]*>/)?.[0]
}

describe('RoomMap notes', () => {
  it('marks only the rooms with a note, whatever their status', () => {
    const html = render()
    expect(noteIcon(tile(html, 'B1'))).toBeDefined()
    expect(noteIcon(tile(html, 'B2'))).toBeUndefined()
    expect(noteIcon(tile(html, 'B3'))).toBeDefined()
    expect(noteIcon(tile(html, 'B4'))).toBeUndefined()
  })

  it('uses the icon from the legend, not a dot in the dibooking colour', () => {
    const html = render()
    const legend = html.slice(0, html.indexOf('<button'))
    expect(legend).toContain('Ada catatan')
    expect(noteIcon(legend)).toBeDefined()
    expect(html).not.toMatch(/rounded-full[^"]*bg-status-dibooking/)
  })

  it.each([undefined, 'deluxe'])(
    'keeps the icon inside the tile (highlight: %s)',
    (highlight) => {
      const icon = noteIcon(tile(render(highlight), 'B1'))
      expect(icon).toMatch(/\babsolute\b/)
      expect(icon).toMatch(/[" ]top-[\d.]+[" ]/)
      expect(icon).toMatch(/[" ]right-[\d.]+[" ]/)
      expect(icon).not.toMatch(/[" ]-(top|right|m|translate)/)
    },
  )
})

describe('RoomMap labels', () => {
  it('names code, type, price, status and note', () => {
    expect(tile(render(), 'B1')).toContain(
      'aria-label="Lihat detail kamar B1 · Standard · Rp 1.850.000 · Tersedia · ada catatan"',
    )
  })

  it('leaves the price out when there is none', () => {
    expect(tile(render(), 'B4')).toContain(
      'aria-label="Lihat detail kamar B4 · Standard · Terisi"',
    )
  })
})
