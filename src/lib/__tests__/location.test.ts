import { describe, expect, it } from 'vitest'
import { locationText } from '../i18n/location'
import type { Locale } from '../i18n/locale'

function stringsFor(locale: Locale): Array<string> {
  const text = locationText[locale]
  const strings: Array<string> = []
  for (const [key, value] of Object.entries(text)) {
    if (typeof value === 'string') {
      strings.push(value)
      continue
    }
    if (typeof value === 'function') {
      if (key === 'roomsIntro')
        strings.push(
          ...([
            text.roomsIntro({
              hasPlans: true,
              multiType: true,
              canChat: true,
            }),
            text.roomsIntro({
              hasPlans: false,
              multiType: false,
              canChat: false,
            }),
          ] as Array<string>),
        )
      else if (key === 'locationDescription')
        strings.push(
          text.locationDescription({
            available: 2,
            nama: 'Kozy',
            alamat: 'Jl. Mawar',
            hasRooms: true,
            hasPlans: false,
            canChat: true,
          }),
          text.locationDescription({
            available: 0,
            nama: 'Kozy',
            alamat: '',
            hasRooms: false,
            hasPlans: false,
            canChat: false,
          }),
        )
      else strings.push((value as (a: string, b: number) => string)('A1', 2))
      continue
    }
    if (typeof value === 'object')
      strings.push(
        ...Object.values(value).filter(
          (item): item is string => typeof item === 'string',
        ),
      )
  }
  return strings
}

describe('locationText', () => {
  it('has the same keys in both languages', () => {
    expect(Object.keys(locationText.en).sort()).toEqual(
      Object.keys(locationText.id).sort(),
    )
  })

  it('keeps visible copy free of em-dashes and blanks in both languages', () => {
    for (const locale of ['id', 'en'] as const) {
      const copy = stringsFor(locale)
      expect(copy.length).toBeGreaterThan(0)
      for (const value of copy) {
        expect(value).not.toContain('—')
        expect(value.trim()).not.toBe('')
      }
    }
  })

  it('uses the right home label', () => {
    expect(locationText.id.home).toBe('Beranda')
    expect(locationText.en.home).toBe('Home')
  })

  it('names the plain list, not a floor plan, when there is no plan', () => {
    const id = locationText.id.roomsIntro({
      hasPlans: false,
      multiType: true,
      canChat: true,
    })
    expect(id).toContain('daftar kamar')
    expect(id).not.toContain('denah')

    const en = locationText.en.roomsIntro({
      hasPlans: false,
      multiType: false,
      canChat: true,
    })
    expect(en).toContain('room list')
    expect(en).not.toContain('floor plan')

    expect(
      locationText.en.roomsIntro({
        hasPlans: true,
        multiType: false,
        canChat: false,
      }),
    ).toContain('floor plan')
  })

  it('drops availability and chat from a description without rooms or WhatsApp', () => {
    const id = locationText.id.locationDescription({
      available: 0,
      nama: 'Kozy',
      alamat: '',
      hasRooms: false,
      hasPlans: false,
      canChat: false,
    })
    expect(id).toBe('Kozy. Lihat foto, fasilitas, dan lokasi.')
    expect(id).not.toContain('tersedia')
    expect(id).not.toContain('WhatsApp')
    expect(id).not.toContain('denah')

    const en = locationText.en.locationDescription({
      available: 0,
      nama: 'Kozy',
      alamat: 'Jl. Mawar',
      hasRooms: false,
      hasPlans: true,
      canChat: false,
    })
    expect(en).toBe('Kozy, Jl. Mawar. See photos, facilities and location.')
    expect(en).not.toContain('available')
    expect(en).not.toContain('WhatsApp')
  })

  it('describes rooms with the right list label and chat note', () => {
    const id = locationText.id.locationDescription({
      available: 3,
      nama: 'Kozy',
      alamat: 'Jl. Mawar',
      hasRooms: true,
      hasPlans: false,
      canChat: true,
    })
    expect(id).toContain('3 kamar tersedia di Kozy, Jl. Mawar.')
    expect(id).toContain('daftar kamar')
    expect(id).not.toContain('denah')
    expect(id).toContain('chat via WhatsApp')

    const en = locationText.en.locationDescription({
      available: 1,
      nama: 'Kozy',
      alamat: '',
      hasRooms: true,
      hasPlans: true,
      canChat: true,
    })
    expect(en).toContain('1 room available at Kozy.')
    expect(en).toContain('floor map')
    expect(en).toContain('then chat via WhatsApp')
  })

  it('translates floor markers and compass directions', () => {
    expect(locationText.id.markers).toEqual({
      pintu: 'Pintu',
      tangga: 'Tangga',
      lift: 'Lift',
      lorong: 'Lorong',
    })
    expect(locationText.en.markers).toEqual({
      pintu: 'Door',
      tangga: 'Stairs',
      lift: 'Elevator',
      lorong: 'Hallway',
    })
    expect(locationText.en.directions.utara).toBe('North')
    expect(locationText.en.compassTitle('north')).toBe(
      'Top of the floor plan faces north',
    )
  })
})
