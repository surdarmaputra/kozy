import type { Locale } from './locale'

export type HomeText = {
  availableHeading: string
  heldHeading: string
  fullHeading: string
  availableHint: string
  unavailableHint: string
  locationsHeading: string
  showAllLocations: (count: number) => string
  viewRooms: string
  viewRoomsAt: (nama: string) => string
  viewLocation: string
  viewLocationAt: (nama: string) => string
  availableOf: (available: number, total: number) => string
  floorHeading: (
    floor: number | null,
    available: number,
    total: number,
  ) => string
  fromLabel: string
  roomPhotoAlt: (tipe: string, lokasi: string) => string
  roomPlace: (tipe: string, lokasi: string) => string
  roomsAvailable: (count: number) => string
  full: string
  perMonth: string
  detailCta: string
  detailAria: (place: string) => string
  chatAria: (place: string) => string
  roomWindowAria: (
    kode: string,
    tipe: string,
    price: string,
    status: string,
  ) => string
}

export const homeText: Record<Locale, HomeText> = {
  id: {
    availableHeading: 'Lampu menyala, kamarnya tersedia',
    heldHeading: 'Semua kamar belum tersedia',
    fullHeading: 'Semua kamar sedang terisi',
    availableHint:
      'Ketuk jendela yang menyala untuk lihat harga dan detail kamarnya.',
    unavailableHint: 'Tanya lewat WhatsApp kapan ada kamar yang kosong.',
    locationsHeading: 'Lokasi',
    showAllLocations: (count) => `Tampilkan semua lokasi (${count})`,
    viewRooms: 'Lihat kamar',
    viewRoomsAt: (nama) => `Lihat kamar di ${nama}`,
    viewLocation: 'Lihat lokasi',
    viewLocationAt: (nama) => `Lihat lokasi di ${nama}`,
    availableOf: (available, total) => `${available} dari ${total} tersedia`,
    floorHeading: (floor, available, total) =>
      floor === null
        ? `${available} dari ${total} tersedia`
        : `Lantai ${floor} · ${available} dari ${total} tersedia`,
    fromLabel: 'mulai',
    roomPhotoAlt: (tipe, lokasi) => `Kamar ${tipe} di ${lokasi}`,
    roomPlace: (tipe, lokasi) => `${tipe} di ${lokasi}`,
    roomsAvailable: (count) => `${count} kamar tersedia`,
    full: 'Penuh',
    perMonth: 'per bulan',
    detailCta: 'Lihat detail',
    detailAria: (place) => `Lihat detail, ${place}`,
    chatAria: (place) => `Chat via WhatsApp, ${place}`,
    roomWindowAria: (kode, tipe, price, status) =>
      [`Lihat detail kamar ${kode}`, tipe, price, status]
        .filter(Boolean)
        .join(' · '),
  },
  en: {
    availableHeading: 'The lamps are on, rooms are available',
    heldHeading: 'No rooms are available yet',
    fullHeading: 'All rooms are full right now',
    availableHint: 'Tap a lit window to see its price and details.',
    unavailableHint: 'Ask on WhatsApp when a room opens up.',
    locationsHeading: 'Locations',
    showAllLocations: (count) => `Show all locations (${count})`,
    viewRooms: 'View rooms',
    viewRoomsAt: (nama) => `View rooms at ${nama}`,
    viewLocation: 'View location',
    viewLocationAt: (nama) => `View location at ${nama}`,
    availableOf: (available, total) => `${available} of ${total} available`,
    floorHeading: (floor, available, total) =>
      floor === null
        ? `${available} of ${total} available`
        : `Floor ${floor} · ${available} of ${total} available`,
    fromLabel: 'from',
    roomPhotoAlt: (tipe, lokasi) => `Room ${tipe} at ${lokasi}`,
    roomPlace: (tipe, lokasi) => `${tipe} at ${lokasi}`,
    roomsAvailable: (count) =>
      count === 1 ? '1 room available' : `${count} rooms available`,
    full: 'Full',
    perMonth: 'per month',
    detailCta: 'View details',
    detailAria: (place) => `View details, ${place}`,
    chatAria: (place) => `Chat via WhatsApp, ${place}`,
    roomWindowAria: (kode, tipe, price, status) =>
      [`View room ${kode}`, tipe, price, status].filter(Boolean).join(' · '),
  },
}
