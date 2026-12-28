import { describe, expect, it } from 'vitest'
import { lokasiSchema } from '../schema'
import { waLinkForType } from '../wa'

const lokasi = lokasiSchema.parse({
  slug: 'seturan',
  nama: 'Kozy Seturan',
  nomor_wa: '62822',
})

const messageOf = (link: string) => decodeURIComponent(link.split('text=')[1])

describe('waLinkForType', () => {
  it('quotes the starting price of a priced type', () => {
    const link = waLinkForType(
      lokasi,
      { nama: 'Deluxe', hargaMin: 1250000 },
      '628111',
    )
    expect(messageOf(link)).toBe(
      'Halo, saya mau tanya kamar tipe Deluxe di Kozy Seturan. Mulai Rp 1.250.000 per bulan. Apakah masih ada yang tersedia?',
    )
  })

  it('leaves the price sentence out for an unpriced type', () => {
    const link = waLinkForType(
      lokasi,
      { nama: 'Deluxe', hargaMin: 0 },
      '628111',
    )
    expect(messageOf(link)).toBe(
      'Halo, saya mau tanya kamar tipe Deluxe di Kozy Seturan. Apakah masih ada yang tersedia?',
    )
  })

  it('prefers the location number and falls back when it is blank', () => {
    const tipe = { nama: 'Deluxe', hargaMin: 0 }
    expect(waLinkForType(lokasi, tipe, '628111')).toMatch(
      /^https:\/\/wa\.me\/62822\?text=/,
    )
    expect(waLinkForType({ ...lokasi, nomor_wa: '' }, tipe, '628111')).toMatch(
      /^https:\/\/wa\.me\/628111\?text=/,
    )
  })
})
