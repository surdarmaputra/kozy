import {
  denahRowSchema,
  kamarSchema,
  lokasiSchema,
  parseRows,
} from '#/lib/schema'
import type { Catalog, SiteConfig } from '#/lib/schema'

type Rows = Array<Record<string, string>>

const baseConfig: SiteConfig = {
  brand: 'Kozy',
  tagline: 'Kamar kos siap huni',
  wa_default: '628123456789',
  alamat_kantor: '',
  bahasa: 'id',
  mata_uang: 'IDR',
  warna_utama: '',
  warna_aksen: '',
  judul_utama: '',
  judul_kamar: '',
  judul_ketersediaan: '',
  judul_kontak: '',
  teks_kontak: '',
  tagline_id: '',
  tagline_en: '',
  judul_utama_id: '',
  judul_utama_en: '',
  judul_kamar_id: '',
  judul_kamar_en: '',
  judul_ketersediaan_id: '',
  judul_ketersediaan_en: '',
  judul_kontak_id: '',
  judul_kontak_en: '',
  teks_kontak_id: '',
  teks_kontak_en: '',
}

function makeCatalog(input: {
  config?: Partial<SiteConfig>
  lokasi?: Rows
  kamar?: Rows
  denah?: Rows
}): Catalog {
  const skipped: Array<string> = []
  const catalog: Catalog = {
    config: { ...baseConfig, ...input.config },
    lokasi: parseRows(lokasiSchema, input.lokasi ?? [], 'lokasi', skipped),
    kamar: parseRows(kamarSchema, input.kamar ?? [], 'kamar', skipped),
    denah: parseRows(denahRowSchema, input.denah ?? [], 'denah', skipped),
    source: 'seed',
    fetchedAt: '2026-01-01T00:00:00.000Z',
    skipped,
  }
  if (skipped.length > 0)
    throw new Error(`invalid catalog fixture: ${skipped.join('; ')}`)
  return catalog
}

export const locationOnly: Catalog = makeCatalog({
  lokasi: [
    {
      slug: 'melati',
      nama: 'Kozy Melati',
      alamat: 'Jl. Melati No. 1',
      nomor_wa: '628111222333',
      aktif: 'TRUE',
    },
  ],
})

export const bareRooms: Catalog = makeCatalog({
  lokasi: [{ slug: 'melati', nama: 'Kozy Melati', aktif: 'TRUE' }],
  kamar: [
    { kode: 'A1', lokasi_slug: 'melati', status: 'kosong' },
    { kode: 'A2', lokasi_slug: 'melati', status: 'dibooking' },
    { kode: 'A3', lokasi_slug: 'melati', status: 'terisi' },
  ],
})

const bigLokasi: Rows = Array.from({ length: 8 }, (_, index) => ({
  slug: `kost-${index + 1}`,
  nama: `Kozy Kost ${index + 1}`,
  alamat: `Jl. Kost No. ${index + 1}`,
  aktif: 'TRUE',
}))

const bigKamar: Rows = Array.from({ length: 40 }, (_, index) => ({
  kode: `A${index + 1}`,
  lokasi_slug: 'kost-1',
  lantai: '1',
  luas_m2: '12',
  tipe: 'Standard',
  harga_bulanan: '1250000',
  status: index % 3 === 0 ? 'kosong' : 'terisi',
  aktif: 'TRUE',
}))

export const bigKost: Catalog = makeCatalog({
  lokasi: bigLokasi,
  kamar: bigKamar,
})

export const bilingual: Catalog = makeCatalog({
  config: {
    brand: 'Kozy',
    tagline: 'Kamar kos siap huni',
    tagline_id: 'Kamar kos siap huni',
    tagline_en: 'Move-in ready rooms',
    bahasa: 'id',
    mata_uang: 'IDR',
    warna_utama: '#1f2937',
    warna_aksen: '#f59e0b',
    judul_utama: 'Pilih kamar',
    judul_utama_id: 'Pilih kamar',
    judul_utama_en: 'Choose a room',
    judul_kamar: 'Tipe kamar',
    judul_kamar_id: 'Tipe kamar',
    judul_kamar_en: 'Room types',
    judul_ketersediaan: 'Kamar tersedia',
    judul_ketersediaan_id: 'Kamar tersedia',
    judul_ketersediaan_en: 'Available rooms',
    judul_kontak: 'Hubungi kami',
    judul_kontak_id: 'Hubungi kami',
    judul_kontak_en: 'Contact us',
    teks_kontak: 'Tanya lewat WhatsApp',
    teks_kontak_id: 'Tanya lewat WhatsApp',
    teks_kontak_en: 'Ask on WhatsApp',
  },
  lokasi: [
    {
      slug: 'berawa',
      nama: 'Kozy Berawa',
      alamat: 'Jl. Berawa No. 1',
      deskripsi: 'Dekat pantai',
      deskripsi_id: 'Dekat pantai',
      deskripsi_en: 'Near the beach',
      fasilitas: 'Wi-Fi, AC',
      fasilitas_id: 'Wi-Fi, AC',
      fasilitas_en: 'Wi-Fi, Air conditioning',
      nomor_wa: '628123456789',
      aktif: 'TRUE',
    },
  ],
  kamar: [
    {
      kode: 'A1',
      lokasi_slug: 'berawa',
      lantai: '1',
      luas_m2: '12',
      tipe: 'Standard',
      tipe_id: 'Standard',
      tipe_en: 'Standard Room',
      harga_bulanan: '1250000',
      status: 'kosong',
      fasilitas: 'Kasur, Lemari',
      fasilitas_id: 'Kasur, Lemari',
      fasilitas_en: 'Bed, Wardrobe',
      catatan: 'Dekat pintu',
      catatan_id: 'Dekat pintu',
      catatan_en: 'Near the door',
      aktif: 'TRUE',
    },
    {
      kode: 'A2',
      lokasi_slug: 'berawa',
      lantai: '1',
      luas_m2: '12',
      tipe: 'Standard',
      tipe_id: 'Standard',
      tipe_en: 'Standard Room',
      harga_bulanan: '1250000',
      status: 'terisi',
      fasilitas: 'Kasur, Lemari',
      fasilitas_id: 'Kasur, Lemari',
      fasilitas_en: 'Bed, Wardrobe',
      catatan: '',
      catatan_id: '',
      catatan_en: '',
      aktif: 'TRUE',
    },
    {
      kode: 'B1',
      lokasi_slug: 'berawa',
      lantai: '2',
      luas_m2: '16',
      tipe: 'Deluxe AC',
      tipe_id: 'Deluxe AC',
      tipe_en: 'Deluxe AC',
      harga_bulanan: '1850000',
      status: 'kosong',
      fasilitas: 'AC, Kasur, Lemari',
      fasilitas_id: 'AC, Kasur, Lemari',
      fasilitas_en: 'AC, Bed, Wardrobe',
      catatan: '',
      catatan_id: '',
      catatan_en: '',
      aktif: 'TRUE',
    },
  ],
  denah: [
    {
      lokasi_slug: 'berawa',
      lantai: '1',
      baris: '1',
      sel: 'A1, lorong, A2',
      arah: 'utara',
    },
  ],
})
