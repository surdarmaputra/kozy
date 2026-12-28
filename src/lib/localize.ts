import type { Catalog, Kamar, Lokasi, SiteConfig } from './schema'

export type Locale = 'id' | 'en'

function pickText(
  locale: Locale,
  main: Locale,
  plain: string | undefined,
  id: string | undefined,
  en: string | undefined,
): string {
  const preferred = (locale === 'en' ? en : id) ?? ''
  const other = (locale === 'en' ? id : en) ?? ''
  const order =
    locale === main
      ? [plain ?? '', preferred, other]
      : [preferred, plain ?? '', other]
  const chosen = order.find((value) => value.trim() !== '')
  return chosen ?? ''
}

function pickList(
  locale: Locale,
  main: Locale,
  plain: Array<string> | undefined,
  id: Array<string> | undefined,
  en: Array<string> | undefined,
): Array<string> {
  const preferred = (locale === 'en' ? en : id) ?? []
  const other = (locale === 'en' ? id : en) ?? []
  const order =
    locale === main
      ? [plain ?? [], preferred, other]
      : [preferred, plain ?? [], other]
  const chosen = order.find((list) => list.length > 0)
  return chosen ? [...chosen] : []
}

function localizeConfig(
  config: SiteConfig,
  locale: Locale,
  main: Locale,
): SiteConfig {
  return {
    ...config,
    tagline: pickText(
      locale,
      main,
      config.tagline,
      config.tagline_id,
      config.tagline_en,
    ),
    judul_utama: pickText(
      locale,
      main,
      config.judul_utama ?? '',
      config.judul_utama_id ?? '',
      config.judul_utama_en ?? '',
    ),
    judul_kamar: pickText(
      locale,
      main,
      config.judul_kamar ?? '',
      config.judul_kamar_id ?? '',
      config.judul_kamar_en ?? '',
    ),
    judul_ketersediaan: pickText(
      locale,
      main,
      config.judul_ketersediaan ?? '',
      config.judul_ketersediaan_id ?? '',
      config.judul_ketersediaan_en ?? '',
    ),
    judul_kontak: pickText(
      locale,
      main,
      config.judul_kontak ?? '',
      config.judul_kontak_id ?? '',
      config.judul_kontak_en ?? '',
    ),
    teks_kontak: pickText(
      locale,
      main,
      config.teks_kontak ?? '',
      config.teks_kontak_id ?? '',
      config.teks_kontak_en ?? '',
    ),
  }
}

function localizeLokasi(lokasi: Lokasi, locale: Locale, main: Locale): Lokasi {
  return {
    ...lokasi,
    deskripsi: pickText(
      locale,
      main,
      lokasi.deskripsi,
      lokasi.deskripsi_id,
      lokasi.deskripsi_en,
    ),
    fasilitas: pickList(
      locale,
      main,
      lokasi.fasilitas,
      lokasi.fasilitas_id,
      lokasi.fasilitas_en,
    ),
  }
}

function localizeKamarNames(
  rooms: Array<Kamar>,
  locale: Locale,
  main: Locale,
): Map<string, string> {
  const names = new Map<string, string>()
  if (locale === main) {
    rooms.forEach((room) => {
      if (!names.has(room.tipe)) names.set(room.tipe, room.tipe)
    })
    return names
  }

  const preferred = locale === 'en' ? 'tipe_en' : 'tipe_id'
  const other = locale === 'en' ? 'tipe_id' : 'tipe_en'
  for (const room of rooms) {
    if (names.has(room.tipe)) continue
    const candidate = ((room[preferred] as string | undefined) ?? '').trim()
    if (candidate) names.set(room.tipe, candidate)
  }
  for (const room of rooms) {
    if (names.has(room.tipe)) continue
    const candidate = room.tipe.trim()
    if (candidate) names.set(room.tipe, candidate)
  }
  for (const room of rooms) {
    if (names.has(room.tipe)) continue
    const candidate = ((room[other] as string | undefined) ?? '').trim()
    if (candidate) names.set(room.tipe, candidate)
  }
  return names
}

function localizeKamar(
  rooms: Array<Kamar>,
  locale: Locale,
  main: Locale,
): Array<Kamar> {
  const names = localizeKamarNames(rooms, locale, main)
  return rooms.map((room) => ({
    ...room,
    tipe: names.get(room.tipe) ?? room.tipe,
    catatan: pickText(
      locale,
      main,
      room.catatan,
      room.catatan_id,
      room.catatan_en,
    ),
    fasilitas: pickList(
      locale,
      main,
      room.fasilitas,
      room.fasilitas_id,
      room.fasilitas_en,
    ),
  }))
}

/** Writes the text for `locale` into the plain fields, leaving the `_id` / `_en`
 *  variants in place. Room type names are resolved once per plain `tipe` so a
 *  partly translated Sheet never splits one type into two cards. */
export function localizeCatalog(
  catalog: Catalog,
  locale: 'id' | 'en',
): Catalog {
  const main: Locale = catalog.config.bahasa === 'en' ? 'en' : 'id'
  const localized: Catalog = {
    ...catalog,
    config: localizeConfig(catalog.config, locale, main),
    lokasi: catalog.lokasi.map((item) => localizeLokasi(item, locale, main)),
    kamar: localizeKamar(catalog.kamar, locale, main),
  }
  if (catalog.denah) {
    localized.denah = catalog.denah.map((row) => ({
      ...row,
      sel: [...row.sel],
    }))
  }
  return localized
}
