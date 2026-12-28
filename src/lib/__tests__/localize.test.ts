import { describe, expect, it } from 'vitest'
import { bilingual } from '#/test/catalogs'
import { localizeCatalog } from '../localize'
import { denahRowSchema, kamarSchema, lokasiSchema, parseRows } from '../schema'
import type { Catalog, SiteConfig } from '../schema'

function catalogWith(input: {
  config?: Partial<SiteConfig>
  lokasi?: Array<Record<string, string>>
  kamar?: Array<Record<string, string>>
  denah?: Array<Record<string, string>>
}): Catalog {
  const skipped: Array<string> = []
  const catalog: Catalog = {
    config: {
      brand: 'Kozy',
      tagline: '',
      wa_default: '',
      alamat_kantor: '',
      bahasa: 'id',
      ...input.config,
    },
    lokasi: parseRows(lokasiSchema, input.lokasi ?? [], 'lokasi', skipped),
    kamar: parseRows(kamarSchema, input.kamar ?? [], 'kamar', skipped),
    denah: parseRows(denahRowSchema, input.denah ?? [], 'denah', skipped),
    source: 'seed',
    fetchedAt: '',
    skipped,
  }
  expect(skipped).toEqual([])
  return catalog
}

describe('localizeCatalog', () => {
  it('writes the English text into the plain fields of a bilingual catalog', () => {
    const en = localizeCatalog(bilingual, 'en')
    expect(en.config.tagline).toBe('Move-in ready rooms')
    expect(en.config.judul_utama).toBe('Choose a room')
    expect(en.config.judul_kamar).toBe('Room types')
    expect(en.config.judul_ketersediaan).toBe('Available rooms')
    expect(en.config.judul_kontak).toBe('Contact us')
    expect(en.config.teks_kontak).toBe('Ask on WhatsApp')
    expect(en.lokasi[0].deskripsi).toBe('Near the beach')
    expect(en.lokasi[0].fasilitas).toEqual(['Wi-Fi', 'Air conditioning'])
    expect(en.kamar[0].tipe).toBe('Standard Room')
    expect(en.kamar[0].catatan).toBe('Near the door')
    expect(en.kamar[0].fasilitas).toEqual(['Bed', 'Wardrobe'])
    expect(en.kamar[2].tipe).toBe('Deluxe AC')
    expect(en.denah).toEqual(bilingual.denah)
  })

  it('keeps the plain Indonesian text when Indonesian is the main language', () => {
    const id = localizeCatalog(bilingual, 'id')
    expect(id.config.tagline).toBe('Kamar kos siap huni')
    expect(id.lokasi[0].deskripsi).toBe('Dekat pantai')
    expect(id.kamar[0].tipe).toBe('Standard')
    expect(id.kamar[0].catatan).toBe('Dekat pintu')
    expect(localizeCatalog(bilingual, 'en').config.tagline).not.toBe(
      id.config.tagline,
    )
  })

  it('lets plain win over the locale suffix when the locale is the main language', () => {
    const catalog = catalogWith({
      config: {
        bahasa: 'id',
        tagline: 'Plain',
        tagline_id: 'Suffix ID',
        tagline_en: 'English',
      },
      lokasi: [
        {
          slug: 'x',
          nama: 'X',
          deskripsi: 'Plain',
          deskripsi_id: 'Suffix ID',
          deskripsi_en: 'English',
        },
      ],
    })
    expect(localizeCatalog(catalog, 'id').config.tagline).toBe('Plain')
    expect(localizeCatalog(catalog, 'en').config.tagline).toBe('English')
    expect(localizeCatalog(catalog, 'id').lokasi[0].deskripsi).toBe('Plain')
    expect(localizeCatalog(catalog, 'en').lokasi[0].deskripsi).toBe('English')
  })

  it('falls back suffix → plain → other suffix when the main language is id', () => {
    const catalog = catalogWith({
      config: { bahasa: 'id' },
      lokasi: [
        { slug: 'a', nama: 'A', deskripsi: 'Plain only' },
        {
          slug: 'b',
          nama: 'B',
          deskripsi: '',
          deskripsi_id: 'Indo',
          deskripsi_en: 'English',
        },
        {
          slug: 'c',
          nama: 'C',
          deskripsi: '',
          deskripsi_id: 'Indo only',
        },
        {
          slug: 'd',
          nama: 'D',
          deskripsi: 'Plain',
          deskripsi_en: 'English',
        },
      ],
    })
    expect(
      localizeCatalog(catalog, 'en').lokasi.map((item) => item.deskripsi),
    ).toEqual(['Plain only', 'English', 'Indo only', 'English'])
    expect(
      localizeCatalog(catalog, 'id').lokasi.map((item) => item.deskripsi),
    ).toEqual(['Plain only', 'Indo', 'Indo only', 'Plain'])
  })

  it('falls back suffix → plain → other suffix in the other direction, main en', () => {
    const catalog = catalogWith({
      config: { bahasa: 'en' },
      lokasi: [
        {
          slug: 'a',
          nama: 'A',
          deskripsi: 'Plain EN',
          deskripsi_id: 'Terjemahan',
          deskripsi_en: 'Suffix EN',
        },
        { slug: 'b', nama: 'B', deskripsi: 'Plain EN only' },
        {
          slug: 'c',
          nama: 'C',
          deskripsi: '',
          deskripsi_id: '',
          deskripsi_en: 'Only EN',
        },
        { slug: 'd', nama: 'D', deskripsi: '', deskripsi_id: 'Indo' },
      ],
    })
    expect(
      localizeCatalog(catalog, 'id').lokasi.map((item) => item.deskripsi),
    ).toEqual(['Terjemahan', 'Plain EN only', 'Only EN', 'Indo'])
    expect(
      localizeCatalog(catalog, 'en').lokasi.map((item) => item.deskripsi),
    ).toEqual(['Plain EN', 'Plain EN only', 'Only EN', 'Indo'])
  })

  it('applies one room type translation to every room of that type', () => {
    const catalog = catalogWith({
      config: { bahasa: 'id' },
      lokasi: [{ slug: 'x', nama: 'X' }],
      kamar: [
        {
          kode: 'A1',
          lokasi_slug: 'x',
          status: 'kosong',
          tipe: 'Standard',
          tipe_id: 'Standard',
          tipe_en: '',
        },
        {
          kode: 'A2',
          lokasi_slug: 'x',
          status: 'kosong',
          tipe: 'Standard',
          tipe_id: 'Standard',
          tipe_en: 'Standard Room',
        },
        {
          kode: 'B1',
          lokasi_slug: 'x',
          status: 'kosong',
          tipe: 'Studio',
          tipe_en: 'Studio A',
        },
        {
          kode: 'B2',
          lokasi_slug: 'x',
          status: 'kosong',
          tipe: 'Studio',
          tipe_en: 'Studio B',
        },
      ],
    })
    expect(
      localizeCatalog(catalog, 'en').kamar.map((room) => room.tipe),
    ).toEqual(['Standard Room', 'Standard Room', 'Studio A', 'Studio A'])
    expect(
      localizeCatalog(catalog, 'id').kamar.map((room) => room.tipe),
    ).toEqual(['Standard', 'Standard', 'Studio', 'Studio'])
  })

  it('lets plain win for room types when English is the main language', () => {
    const catalog = catalogWith({
      config: { bahasa: 'en' },
      lokasi: [{ slug: 'x', nama: 'X' }],
      kamar: [
        {
          kode: 'A1',
          lokasi_slug: 'x',
          status: 'kosong',
          tipe: 'Standard',
          tipe_id: 'Standard ID',
          tipe_en: 'Suffix EN',
        },
      ],
    })
    expect(localizeCatalog(catalog, 'en').kamar[0].tipe).toBe('Standard')
    expect(localizeCatalog(catalog, 'id').kamar[0].tipe).toBe('Standard ID')
  })

  it('falls back facility lists the same way', () => {
    const catalog = catalogWith({
      config: { bahasa: 'id' },
      lokasi: [
        {
          slug: 'a',
          nama: 'A',
          fasilitas: '',
          fasilitas_id: '',
          fasilitas_en: 'Wi-Fi, AC',
        },
        {
          slug: 'b',
          nama: 'B',
          fasilitas: 'Kasur',
          fasilitas_en: 'Bed',
        },
      ],
    })
    expect(
      localizeCatalog(catalog, 'en').lokasi.map((item) => item.fasilitas),
    ).toEqual([['Wi-Fi', 'AC'], ['Bed']])
    expect(
      localizeCatalog(catalog, 'id').lokasi.map((item) => item.fasilitas),
    ).toEqual([['Wi-Fi', 'AC'], ['Kasur']])
  })

  it('does not mutate the input catalog', () => {
    const before = JSON.stringify(bilingual)
    const en = localizeCatalog(bilingual, 'en')
    expect(JSON.stringify(bilingual)).toBe(before)
    expect(en).not.toBe(bilingual)
    expect(en.config).not.toBe(bilingual.config)
    expect(en.lokasi[0]).not.toBe(bilingual.lokasi[0])
    expect(en.kamar[0]).not.toBe(bilingual.kamar[0])
  })
})
