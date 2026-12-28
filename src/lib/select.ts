import type { Arah, Catalog, DenahRow, Kamar, Lokasi } from './schema'

function compareFloors(a: number | null, b: number | null): number {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1
  return a - b
}

export type LokasiSummary = Lokasi & {
  kamarKosong: number
  kamarTotal: number
  hargaMulai: number
}

export function roomsFor(catalog: Catalog, slug: string): Array<Kamar> {
  return catalog.kamar
    .filter((room) => room.aktif && room.lokasi_slug === slug)
    .sort(
      (a, b) =>
        compareFloors(a.lantai, b.lantai) || a.kode.localeCompare(b.kode, 'id'),
    )
}

export function activeLokasi(catalog: Catalog): Array<LokasiSummary> {
  return catalog.lokasi
    .filter((lokasi) => lokasi.aktif)
    .map((lokasi) => {
      const rooms = roomsFor(catalog, lokasi.slug)
      const available = rooms.filter((room) => room.status === 'kosong')
      // Quote the cheapest room a visitor can actually take. Falling back to
      // the whole floor keeps a fully occupied location from reading "Rp0".
      const prices = (available.length > 0 ? available : rooms)
        .map((room) => room.harga_bulanan)
        .filter((price) => price > 0)
      return {
        ...lokasi,
        kamarKosong: available.length,
        kamarTotal: rooms.length,
        hargaMulai: prices.length > 0 ? Math.min(...prices) : 0,
      }
    })
    .sort(
      (a, b) =>
        b.kamarKosong - a.kamarKosong || a.nama.localeCompare(b.nama, 'id'),
    )
}

export function findLokasi(catalog: Catalog, slug: string): Lokasi | undefined {
  return catalog.lokasi.find(
    (lokasi) => lokasi.aktif && lokasi.slug === slug.toLowerCase(),
  )
}

export function groupByFloor(
  rooms: Array<Kamar>,
): Array<{ lantai: number | null; rooms: Array<Kamar> }> {
  const floors = new Map<number | null, Array<Kamar>>()
  rooms.forEach((room) => {
    const bucket = floors.get(room.lantai) ?? []
    bucket.push(room)
    floors.set(room.lantai, bucket)
  })
  return [...floors.entries()]
    .sort((a, b) => compareFloors(a[0], b[0]))
    .map(([lantai, list]) => ({ lantai, rooms: list }))
}

export type RoomType = {
  /** As typed in the Sheet, used verbatim in headings. */
  nama: string
  slug: string
  rooms: Array<Kamar>
  kosong: number
  hargaMin: number
  hargaMax: number
  luasMin: number
  luasMax: number
  /** Only what every room of this type actually has. Listing the union would
   *  promise an AC to whoever ends up in the room without one. */
  fasilitas: Array<string>
  foto: string
}

export function tipeSlug(tipe: string): string {
  return tipe
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export type PlanMarker = 'pintu' | 'tangga' | 'lift' | 'lorong'

const planMarkers: ReadonlyArray<PlanMarker> = [
  'pintu',
  'tangga',
  'lift',
  'lorong',
]

/** One square of a floor drawing. `spot` is any token the owner typed that is
 *  neither a known marker nor a room code on this location, shown verbatim. */
export type PlanCell =
  | { kind: 'room'; room: Kamar }
  | { kind: 'marker'; marker: PlanMarker }
  | { kind: 'spot'; label: string }
  | { kind: 'gap' }

export type FloorPlan = {
  lantai: number
  arah: Arah | ''
  rows: Array<Array<PlanCell>>
  /** Active rooms on this floor the drawing left out. Rendered as a plain wrap
   *  row so a typo in `denah` can never hide a room. */
  unmapped: Array<Kamar>
}

function toCell(
  token: string,
  byCode: Map<string, Kamar>,
  placed: Set<string>,
): PlanCell {
  const key = token.toLowerCase()
  if (token === '.' || token === '') return { kind: 'gap' }
  if ((planMarkers as ReadonlyArray<string>).includes(key))
    return { kind: 'marker', marker: key as PlanMarker }
  const room = byCode.get(key)
  if (room) {
    placed.add(key)
    return { kind: 'room', room }
  }
  return { kind: 'spot', label: token }
}

/** Turns the `denah` rows for a location into one drawing per floor. Returns an
 *  empty array when the location has no `denah` rows; a floor with no rows is
 *  simply absent, and the caller renders it as the plain per-floor listing. */
export function floorPlansFor(
  catalog: Catalog,
  slug: string,
): Array<FloorPlan> {
  const target = slug.toLowerCase()
  const forLokasi = (catalog.denah ?? []).filter(
    (row) => row.lokasi_slug === target,
  )
  if (forLokasi.length === 0) return []

  const rooms = roomsFor(catalog, slug)
  const byCode = new Map(rooms.map((room) => [room.kode.toLowerCase(), room]))

  const floors = new Map<number, Array<DenahRow>>()
  forLokasi.forEach((row) => {
    const bucket = floors.get(row.lantai) ?? []
    bucket.push(row)
    floors.set(row.lantai, bucket)
  })

  const placed = new Set<string>()
  const built = [...floors.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([lantai, floorRows]) => {
      const arah: Arah | '' =
        floorRows.find((row) => row.arah !== '')?.arah ?? ''
      const rows = [...floorRows]
        .sort((a, b) => a.baris - b.baris)
        .map((row) => row.sel.map((token) => toCell(token, byCode, placed)))
      return { lantai, arah, rows }
    })

  return built.map((floor) => ({
    ...floor,
    unmapped: rooms.filter(
      (room) =>
        room.lantai === floor.lantai && !placed.has(room.kode.toLowerCase()),
    ),
  }))
}

export function roomTypesFor(catalog: Catalog, slug: string): Array<RoomType> {
  const groups = new Map<string, Array<Kamar>>()
  roomsFor(catalog, slug).forEach((room) => {
    const key = tipeSlug(room.tipe)
    const bucket = groups.get(key) ?? []
    bucket.push(room)
    groups.set(key, bucket)
  })

  return [...groups.entries()]
    .map(([key, rooms]) => {
      const prices = rooms
        .map((room) => room.harga_bulanan)
        .filter((price) => price > 0)
      const sizes = rooms.map((room) => room.luas_m2).filter((size) => size > 0)
      const shared = rooms
        .slice(1)
        .reduce(
          (kept, room) => kept.filter((item) => room.fasilitas.includes(item)),
          rooms[0].fasilitas,
        )
      return {
        nama: rooms[0].tipe,
        slug: key,
        rooms,
        kosong: rooms.filter((room) => room.status === 'kosong').length,
        hargaMin: prices.length > 0 ? Math.min(...prices) : 0,
        hargaMax: prices.length > 0 ? Math.max(...prices) : 0,
        luasMin: sizes.length > 0 ? Math.min(...sizes) : 0,
        luasMax: sizes.length > 0 ? Math.max(...sizes) : 0,
        fasilitas: shared,
        foto:
          rooms.find((room) => room.foto_urls.length > 0)?.foto_urls[0] ?? '',
      }
    })
    .sort((a, b) => b.kosong - a.kosong || a.hargaMin - b.hargaMin)
}

export type HomeType = {
  lokasi: LokasiSummary
  tipe: RoomType
  /** Cheapest room of this type a visitor can take, 0 when it has no price. */
  harga: number
}

/** Every type with an available room across the active locations, cheapest
 *  first and unpriced last. When the whole business is full it lists every type
 *  instead, so the home page never goes empty. */
export function homeTypesFor(catalog: Catalog): Array<HomeType> {
  const all = activeLokasi(catalog).flatMap((lokasi) =>
    roomTypesFor(catalog, lokasi.slug).map((tipe) => ({ lokasi, tipe })),
  )
  const available = all.filter(({ tipe }) => tipe.kosong > 0)

  return (available.length > 0 ? available : all)
    .map(({ lokasi, tipe }) => {
      const prices = tipe.rooms
        .filter((room) => tipe.kosong === 0 || room.status === 'kosong')
        .map((room) => room.harga_bulanan)
        .filter((price) => price > 0)
      return {
        lokasi,
        tipe,
        harga: prices.length > 0 ? Math.min(...prices) : 0,
      }
    })
    .sort(
      (a, b) =>
        Number(a.harga === 0) - Number(b.harga === 0) ||
        a.harga - b.harga ||
        a.tipe.nama.localeCompare(b.tipe.nama, 'id'),
    )
}

function withoutSpeed(facility: string): string {
  return facility.replace(/\s+\d+(?:[.,]\d+)?\s*[mg]bps$/i, '')
}

/** Only what every location has, ignoring case. Locations rarely share one
 *  internet speed, so "Wi-Fi 200 Mbps" and "Wi-Fi 100 Mbps" meet as "Wi-Fi"
 *  rather than dropping out or promising the faster one everywhere. */
export function sharedFacilities(lokasi: Array<LokasiSummary>): Array<string> {
  if (lokasi.length === 0) return []

  const keyOf = (item: string) => withoutSpeed(item).toLowerCase()
  const keys = new Set(lokasi[0].fasilitas.map(keyOf))

  return [...keys].flatMap((key) => {
    const matches = lokasi.map(({ fasilitas }) =>
      fasilitas.filter((item) => keyOf(item) === key),
    )
    if (matches.some((items) => items.length === 0)) return []
    const [first, ...rest] = matches.flat()
    const same = rest.every(
      (item) => item.toLowerCase() === first.toLowerCase(),
    )
    return [same ? first : withoutSpeed(first)]
  })
}
