import type { Arah } from '#/lib/schema'
import type { PlanMarker } from '#/lib/select'
import type { Locale } from './locale'

export type LocationDescriptionInput = {
  available: number
  nama: string
  alamat: string
  hasRooms: boolean
  hasPlans: boolean
  canChat: boolean
}

export type LocationIntroOptions = {
  hasPlans: boolean
  multiType: boolean
  canChat: boolean
}

export type LocationText = {
  home: string
  roomsHeading: string
  roomsIntro: (options: LocationIntroOptions) => string
  chooseTypeLabel: string
  allTypes: string
  typeAvailable: (available: number, total: number) => string
  hasNoteTitle: string
  askPrompt: (nama: string) => string
  roomPhotoAlt: (name: string, lokasi: string) => string
  moreFacilities: (count: number) => string
  seeDetails: string
  floorLabel: string
  floorPlanLabel: (lantai: number) => string
  notMapped: string
  selectedTypeFallback: string
  roomTileLabel: (summary: string, status: string, hasNote: boolean) => string
  dimmedRoomLabel: (kode: string, tipe: string) => string
  markers: Record<PlanMarker, string>
  directions: Record<Arah, string>
  compassTitle: (direction: string) => string
  pricePerMonth: string
  sizeLabel: string
  noteLabel: string
  availableFact: string
  roomTitle: (kode: string) => string
  roomDescription: (tipe: string, lokasi: string) => string
  roomOccupied: string
  roomOccupiedLabel: string
  close: string
  locationDescription: (input: LocationDescriptionInput) => string
}

function placeOf(nama: string, alamat: string): string {
  const address = alamat.trim()
  return address ? `${nama}, ${address}` : nama
}

export const locationText: Record<Locale, LocationText> = {
  id: {
    home: 'Beranda',
    roomsHeading: 'Pilih kamar',
    roomsIntro: ({ hasPlans, multiType, canChat }) => {
      const place = hasPlans ? 'denah' : 'daftar kamar'
      const chat = canChat ? ', dan tombol WhatsApp' : ''
      if (multiType)
        return `Ketuk tipe untuk menyorotnya di ${place}. Ketuk kamar untuk lihat harga, catatan${chat}.`
      return `Ketuk kamar di ${place} untuk lihat harga, catatan${chat}.`
    },
    chooseTypeLabel: 'Pilih tipe kamar',
    allTypes: 'Semua tipe',
    typeAvailable: (available, total) => `${available}/${total} tersedia`,
    hasNoteTitle: 'Ada kamar dengan catatan',
    askPrompt: (nama) =>
      `Belum yakin kamar yang mana? Tanya dulu kamar yang tersedia di ${nama}.`,
    roomPhotoAlt: (name, lokasi) => `Kamar ${name} di ${lokasi}`,
    moreFacilities: (count) => `+${count} lainnya`,
    seeDetails: 'Lihat detail',
    floorLabel: 'Lantai',
    floorPlanLabel: (lantai) => `Denah lantai ${lantai}`,
    notMapped: 'Belum dipetakan',
    selectedTypeFallback: 'yang dipilih',
    roomTileLabel: (summary, status, hasNote) =>
      `Lihat detail kamar ${summary} · ${status}${hasNote ? ' · ada catatan' : ''}`,
    dimmedRoomLabel: (kode, tipe) => `Kamar ${kode} bukan tipe ${tipe}.`,
    markers: {
      pintu: 'Pintu',
      tangga: 'Tangga',
      lift: 'Lift',
      lorong: 'Lorong',
    },
    directions: {
      utara: 'Utara',
      timur: 'Timur',
      selatan: 'Selatan',
      barat: 'Barat',
    },
    compassTitle: (direction) =>
      `Arah atas denah menghadap ${direction.toLowerCase()}`,
    pricePerMonth: 'Harga per bulan',
    sizeLabel: 'Luas',
    noteLabel: 'Catatan',
    availableFact: 'Tersedia',
    roomTitle: (kode) => `Kamar ${kode}`,
    roomDescription: (tipe, lokasi) => `${tipe} di ${lokasi}`,
    roomOccupied: 'Kamar sudah terisi',
    roomOccupiedLabel: 'Kamar ini sudah terisi dan tidak bisa dibooking',
    close: 'Tutup',
    locationDescription: ({
      available,
      nama,
      alamat,
      hasRooms,
      hasPlans,
      canChat,
    }) => {
      const place = placeOf(nama, alamat)
      if (!hasRooms) {
        return canChat
          ? `${place}. Lihat foto, fasilitas, dan lokasi, lalu chat via WhatsApp.`
          : `${place}. Lihat foto, fasilitas, dan lokasi.`
      }
      const list = hasPlans ? 'denah kamar' : 'daftar kamar'
      const chat = canChat ? ', lalu chat via WhatsApp' : ''
      return `${available} kamar tersedia di ${place}. Lihat ${list}, harga, dan fasilitas tiap tipe${chat}.`
    },
  },
  en: {
    home: 'Home',
    roomsHeading: 'Pick a room',
    roomsIntro: ({ hasPlans, multiType, canChat }) => {
      const place = hasPlans ? 'floor plan' : 'room list'
      const chat = canChat ? ' and WhatsApp button' : ''
      if (multiType)
        return `Tap a type to highlight it on the ${place}. Tap a room to see its price, notes${chat}.`
      return `Tap a room on the ${place} to see its price, notes${chat}.`
    },
    chooseTypeLabel: 'Choose a room type',
    allTypes: 'All types',
    typeAvailable: (available, total) => `${available}/${total} available`,
    hasNoteTitle: 'Some rooms have a note',
    askPrompt: (nama) =>
      `Not sure which room fits? Ask about the available rooms at ${nama}.`,
    roomPhotoAlt: (name, lokasi) => `Room ${name} at ${lokasi}`,
    moreFacilities: (count) => `+${count} more`,
    seeDetails: 'See details',
    floorLabel: 'Floor',
    floorPlanLabel: (lantai) => `Floor plan for floor ${lantai}`,
    notMapped: 'Not mapped',
    selectedTypeFallback: 'the selected type',
    roomTileLabel: (summary, status, hasNote) =>
      `View room details ${summary} · ${status}${hasNote ? ' · has a note' : ''}`,
    dimmedRoomLabel: (kode, tipe) => `Room ${kode} is not the ${tipe} type.`,
    markers: {
      pintu: 'Door',
      tangga: 'Stairs',
      lift: 'Elevator',
      lorong: 'Hallway',
    },
    directions: {
      utara: 'North',
      timur: 'East',
      selatan: 'South',
      barat: 'West',
    },
    compassTitle: (direction) =>
      `Top of the floor plan faces ${direction.toLowerCase()}`,
    pricePerMonth: 'Price per month',
    sizeLabel: 'Size',
    noteLabel: 'Note',
    availableFact: 'Available',
    roomTitle: (kode) => `Room ${kode}`,
    roomDescription: (tipe, lokasi) => `${tipe} at ${lokasi}`,
    roomOccupied: 'Room is occupied',
    roomOccupiedLabel: 'This room is occupied and cannot be booked',
    close: 'Close',
    locationDescription: ({
      available,
      nama,
      alamat,
      hasRooms,
      hasPlans,
      canChat,
    }) => {
      const place = placeOf(nama, alamat)
      if (!hasRooms) {
        return canChat
          ? `${place}. See photos, facilities and location, then chat via WhatsApp.`
          : `${place}. See photos, facilities and location.`
      }
      const rooms = available === 1 ? 'room' : 'rooms'
      const list = hasPlans ? 'floor map' : 'room list'
      const chat = canChat ? ', then chat via WhatsApp' : ''
      return `${available} ${rooms} available at ${place}. See the ${list}, prices and facilities for each type${chat}.`
    },
  },
}
