import { describe, expect, it } from 'vitest'
import { sharedText } from '../i18n/shared'

function stringsIn(value: unknown): Array<string> {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') {
    const result = value('Deluxe', 2)
    return typeof result === 'string' ? [result] : []
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(stringsIn)
  }
  return []
}

describe('sharedText', () => {
  it('names all three statuses in both languages', () => {
    expect(sharedText.id.status).toEqual({
      kosong: 'Tersedia',
      dibooking: 'Dibooking',
      terisi: 'Terisi',
    })
    expect(sharedText.en.status).toEqual({
      kosong: 'Available',
      dibooking: 'Booked',
      terisi: 'Occupied',
    })
  })

  it('keeps visible copy free of em-dashes and blanks in both languages', () => {
    for (const locale of ['id', 'en'] as const) {
      const copy = stringsIn(sharedText[locale])
      expect(copy.length).toBeGreaterThan(0)
      for (const value of copy) {
        expect(value).not.toContain('—')
        expect(value.trim()).not.toBe('')
      }
    }
  })

  it('pluralises English room counts', () => {
    expect(sharedText.en.seeAvailableRooms(1)).toBe('View 1 available room')
    expect(sharedText.en.seeAvailableRooms(3)).toBe('View 3 available rooms')
  })
})
