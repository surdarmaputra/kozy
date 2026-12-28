import { describe, expect, it } from 'vitest'
import { kamarSchema, lokasiSchema } from '../schema'
import { waLinkForLokasi, waLinkForRoom, waLinkForType } from '../wa'

const lokasi = lokasiSchema.parse({
  slug: 'seturan',
  nama: 'Kozy Seturan',
  nomor_wa: '62822',
})

const kamar = kamarSchema.parse({
  kode: 'A1',
  lokasi_slug: 'seturan',
  lantai: '2',
  luas_m2: '12',
  harga_bulanan: '1500000',
  status: 'kosong',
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

  it('writes the English message', () => {
    const link = waLinkForType(
      lokasi,
      { nama: 'Deluxe', hargaMin: 1250000 },
      '628111',
      { locale: 'en' },
    )
    expect(messageOf(link)).toBe(
      'Hi, I would like to ask about the Deluxe room type at Kozy Seturan. Starting from IDR 1,250,000 per month. Are any still available?',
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

describe('waLinkForRoom', () => {
  it('names the room, price, size and floor in Indonesian', () => {
    expect(messageOf(waLinkForRoom(lokasi, kamar, '628111'))).toBe(
      'Halo, saya mau tanya kamar A1 di Kozy Seturan. Rp 1.500.000 per bulan, 12 m², lantai 2. Apakah masih tersedia?',
    )
  })

  it('writes the English message', () => {
    expect(
      messageOf(waLinkForRoom(lokasi, kamar, '628111', { locale: 'en' })),
    ).toBe(
      'Hi, I would like to ask about room A1 at Kozy Seturan. IDR 1,500,000 per month, 12 m², floor 2. Is it still available?',
    )
  })

  it('leaves out a missing price, size or floor', () => {
    const bare = kamarSchema.parse({
      kode: 'A1',
      lokasi_slug: 'seturan',
      lantai: '',
      luas_m2: '',
      harga_bulanan: '',
      status: 'kosong',
    })
    expect(messageOf(waLinkForRoom(lokasi, bare, '628111'))).toBe(
      'Halo, saya mau tanya kamar A1 di Kozy Seturan. Apakah masih tersedia?',
    )
  })
})

describe('waLinkForLokasi', () => {
  it('writes the location message in both languages', () => {
    expect(messageOf(waLinkForLokasi(lokasi, '628111'))).toBe(
      'Halo, saya mau tanya kamar mana saja yang tersedia di Kozy Seturan.',
    )
    expect(messageOf(waLinkForLokasi(lokasi, '628111', { locale: 'en' }))).toBe(
      'Hi, I would like to ask which rooms are available at Kozy Seturan.',
    )
  })
})

describe('missing number', () => {
  it('returns an empty link when neither the location nor the fallback has a number', () => {
    const noNumber = { ...lokasi, nomor_wa: '' }
    expect(waLinkForRoom(noNumber, kamar, '')).toBe('')
    expect(waLinkForLokasi(noNumber, '')).toBe('')
    expect(waLinkForType(noNumber, { nama: 'Deluxe', hargaMin: 0 }, '')).toBe(
      '',
    )
  })
})
