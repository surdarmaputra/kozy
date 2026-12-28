import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RoomDetailContent } from '#/components/room-detail-dialog'
import { TypeDetailContent } from '#/components/type-detail-dialog'
import { SiteProvider } from '#/components/site-provider'
import { Dialog } from '#/components/ui/dialog'
import { localizeCatalog } from '#/lib/localize'
import { roomTypesFor, roomsFor } from '#/lib/select'
import { bareRooms, bilingual } from '#/test/catalogs'
import type { ReactNode } from 'react'
import type { Locale } from '#/lib/i18n/locale'
import type { Catalog } from '#/lib/schema'

function renderWith(catalog: Catalog, locale: Locale, node: ReactNode): string {
  return renderToStaticMarkup(
    <SiteProvider catalog={catalog} locale={locale}>
      <Dialog open>{node}</Dialog>
    </SiteProvider>,
  )
}

describe('RoomDetailContent', () => {
  const room = roomsFor(bareRooms, 'melati')[0]

  it('omits blank price, size, floor, note and photo', () => {
    const html = renderWith(
      bareRooms,
      'id',
      <RoomDetailContent
        room={room}
        lokasi={bareRooms.lokasi[0]}
        fallbackNumber={bareRooms.config.wa_default}
      />,
    )
    expect(html).toContain('Kamar A1')
    expect(html).toContain('Tutup')
    expect(html).not.toContain('Harga per bulan')
    expect(html).not.toContain('Luas')
    expect(html).not.toContain('Lantai')
    expect(html).not.toContain('Catatan')
    expect(html).not.toContain('m²')
    expect(html).not.toContain('null')
    expect(html).not.toContain('Rp')
    expect(html).not.toContain('Tanya')
    expect(html).not.toContain('fill-wall')
    expect(html).not.toContain('aspect-[16/10]')
  })

  it('omits the chat action when there is no WhatsApp number', () => {
    const noWa: Catalog = {
      ...bareRooms,
      config: { ...bareRooms.config, wa_default: '' },
    }
    const html = renderWith(
      noWa,
      'id',
      <RoomDetailContent
        room={room}
        lokasi={noWa.lokasi[0]}
        fallbackNumber={noWa.config.wa_default}
      />,
    )
    expect(html).not.toContain('wa.me')
    expect(html).not.toContain('Chat via WhatsApp')
    expect(html).toContain('Tutup')
  })

  it('translates every visible label to English', () => {
    const en = localizeCatalog(bilingual, 'en')
    const enRoom = roomsFor(en, 'berawa')[0]
    const html = renderWith(
      en,
      'en',
      <RoomDetailContent
        room={enRoom}
        lokasi={en.lokasi[0]}
        fallbackNumber={en.config.wa_default}
      />,
    )
    expect(html).toContain('Room A1')
    expect(html).toContain('Standard Room at Kozy Berawa')
    expect(html).toContain('Price per month')
    expect(html).toContain('Size')
    expect(html).toContain('Floor')
    expect(html).toContain('Note')
    expect(html).toContain('Near the door')
    expect(html).toContain('Close')
    for (const phrase of [
      'Kamar',
      'Tutup',
      'Catatan',
      'Harga',
      'Luas',
      'Lantai',
      'Dekat pintu',
      'Tersedia',
      'Dibooking',
      'Terisi',
    ])
      expect(html).not.toContain(phrase)
  })
})

describe('TypeDetailContent', () => {
  const tipe = roomTypesFor(bareRooms, 'melati')[0]

  it('omits blank price, size and photo but keeps availability', () => {
    const html = renderWith(
      bareRooms,
      'id',
      <TypeDetailContent
        tipe={tipe}
        lokasi={bareRooms.lokasi[0]}
        fallbackNumber={bareRooms.config.wa_default}
      />,
    )
    expect(html).toContain('Standard')
    expect(html).toContain('Tersedia')
    expect(html).toContain('1 / 3')
    expect(html).toContain('Tutup')
    expect(html).not.toContain('Harga per bulan')
    expect(html).not.toContain('Luas')
    expect(html).not.toContain('m²')
    expect(html).not.toContain('null')
    expect(html).not.toContain('Rp')
    expect(html).not.toContain('Tanya')
    expect(html).not.toContain('fill-wall')
    expect(html).not.toContain('aspect-[16/10]')
  })

  it('omits the chat action when there is no WhatsApp number', () => {
    const noWa: Catalog = {
      ...bareRooms,
      config: { ...bareRooms.config, wa_default: '' },
    }
    const html = renderWith(
      noWa,
      'id',
      <TypeDetailContent
        tipe={tipe}
        lokasi={noWa.lokasi[0]}
        fallbackNumber={noWa.config.wa_default}
      />,
    )
    expect(html).not.toContain('wa.me')
    expect(html).not.toContain('Chat via WhatsApp')
    expect(html).toContain('Tutup')
  })

  it('translates every visible label to English', () => {
    const en = localizeCatalog(bilingual, 'en')
    const enTipe = roomTypesFor(en, 'berawa')[0]
    const html = renderWith(
      en,
      'en',
      <TypeDetailContent
        tipe={enTipe}
        lokasi={en.lokasi[0]}
        fallbackNumber={en.config.wa_default}
      />,
    )
    expect(html).toContain('Standard Room')
    expect(html).toContain('Price per month')
    expect(html).toContain('Size')
    expect(html).toContain('Available')
    expect(html).toContain('1 / 2')
    expect(html).toContain('Close')
    for (const phrase of [
      'Kamar',
      'Tutup',
      'Harga',
      'Luas',
      'Lantai',
      'Tersedia',
    ])
      expect(html).not.toContain(phrase)
  })
})
