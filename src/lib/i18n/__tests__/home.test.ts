import { describe, expect, it } from 'vitest'
import { homeText } from '../home'
import type { Locale } from '../locale'

function copyFor(locale: Locale): Array<string> {
  const text = homeText[locale]
  return [
    text.availableHeading,
    text.heldHeading,
    text.fullHeading,
    text.availableHint,
    text.unavailableHint,
    text.locationsHeading,
    text.showAllLocations(8),
    text.viewRooms,
    text.viewRoomsAt('Kozy'),
    text.viewLocation,
    text.viewLocationAt('Kozy'),
    text.availableOf(3, 14),
    text.floorHeading(1, 3, 14),
    text.floorHeading(null, 3, 14),
    text.fromLabel,
    text.roomPhotoAlt('Standard', 'Kozy'),
    text.roomPlace('Standard', 'Kozy'),
    text.roomsAvailable(1),
    text.roomsAvailable(3),
    text.full,
    text.perMonth,
    text.detailCta,
    text.detailAria('Standard at Kozy'),
    text.chatAria('Standard at Kozy'),
    text.roomWindowAria('A1', 'Standard', 'Rp 1.000', 'Tersedia'),
  ]
}

describe('homeText', () => {
  it('keeps visible copy non-empty and free of em-dashes in both languages', () => {
    for (const locale of ['id', 'en'] as const) {
      const copy = copyFor(locale)
      expect(copy.length).toBeGreaterThan(0)
      for (const value of copy) {
        expect(value).not.toContain('—')
        expect(value.trim()).not.toBe('')
      }
    }
  })

  it('formats floor rows, counts, and location controls per language', () => {
    expect(homeText.id.floorHeading(1, 3, 14)).toBe(
      'Lantai 1 · 3 dari 14 tersedia',
    )
    expect(homeText.en.floorHeading(1, 3, 14)).toBe(
      'Floor 1 · 3 of 14 available',
    )
    expect(homeText.id.floorHeading(null, 3, 14)).toBe('3 dari 14 tersedia')
    expect(homeText.en.floorHeading(null, 3, 14)).toBe('3 of 14 available')
    expect(homeText.id.showAllLocations(8)).toBe('Tampilkan semua lokasi (8)')
    expect(homeText.en.showAllLocations(8)).toBe('Show all locations (8)')
    expect(homeText.id.locationsHeading).toBe('Lokasi')
    expect(homeText.en.locationsHeading).toBe('Locations')
    expect(homeText.id.viewLocation).toBe('Lihat lokasi')
    expect(homeText.en.viewLocation).toBe('View location')
    expect(homeText.en.roomsAvailable(1)).toBe('1 room available')
    expect(homeText.en.roomsAvailable(3)).toBe('3 rooms available')
  })

  it('omits the price segment from the room window label when empty', () => {
    expect(homeText.id.roomWindowAria('A1', 'Standard', '', 'Tersedia')).toBe(
      'Lihat detail kamar A1 · Standard · Tersedia',
    )
    expect(
      homeText.en.roomWindowAria('A1', 'Standard Room', '', 'Available'),
    ).toBe('View room A1 · Standard Room · Available')
  })
})
