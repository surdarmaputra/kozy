import type { RoomStatus } from '#/lib/schema'
import type { Locale } from './locale'

export type SharedText = {
  skipToContent: string
  loadingPage: string
  mainNav: string
  roomsNav: string
  locationsNav: string
  footerDisclaimer: string
  contactHeading: string
  contactBody: string
  contactMessageContext: (context: string) => string
  contactMessageGeneral: string
  contactCta: string
  status: Record<RoomStatus, string>
  hasNote: string
  notFoundHeading: string
  notFoundBody: string
  notFoundCta: string
  unavailableHeading: string
  unavailableBody: string
  lightboxZoomPhoto: (alt: string) => string
  lightboxZoomOut: string
  lightboxZoomIn: string
  lightboxClose: string
  languageName: string
  homeTitle: (brand: string) => string
  homeDescription: string
  heroHeading: string
  photoAlt: (name: string) => string
  seeAvailableRooms: (count: number) => string
  seeRooms: string
  startingFrom: string
  perMonth: string
  pickYourRoom: string
  roomsIntroEmpty: string
  roomsIntroFull: string
  roomsIntroAvailable: string
  sharedFacilitiesHeading: (count: number) => string
  locationNotFoundTitle: (brand: string) => string
  locationNotFoundHeading: string
  locationNotFoundBody: string
  locationNotFoundCta: string
  locationTitle: (nama: string, area: string) => string
  locationDescription: (
    available: number,
    nama: string,
    alamat: string,
  ) => string
  allLocations: string
  roomsAvailable: string
  availableOf: (available: number, total: number) => string
  sharedFacilities: string
  onMap: string
  mapTitle: (nama: string) => string
  openMaps: string
  galleryLabel: (nama: string) => string
  buildingAlt: (nama: string) => string
  facilityAlt: (nama: string, index: number) => string
}

export const sharedText: Record<Locale, SharedText> = {
  id: {
    skipToContent: 'Lewati ke konten',
    loadingPage: 'Memuat halaman',
    mainNav: 'Utama',
    roomsNav: 'Kamar',
    locationsNav: 'Lokasi',
    footerDisclaimer:
      'Harga dan ketersediaan bisa berubah, konfirmasi dulu lewat WhatsApp sebelum berkunjung.',
    contactHeading: 'Ada yang mau ditanyakan?',
    contactBody:
      'Harga, minimum sewa, aturan tamu, atau apa pun yang belum ada di halaman ini. Kirim pesan, kami balas pada jam kerja.',
    contactMessageContext: (context) => `Halo, saya mau tanya soal ${context}.`,
    contactMessageGeneral: 'Halo, saya mau tanya soal kamar yang tersedia.',
    contactCta: 'Chat via WhatsApp',
    status: {
      kosong: 'Tersedia',
      dibooking: 'Dibooking',
      terisi: 'Terisi',
    },
    hasNote: 'Ada catatan',
    notFoundHeading: 'Halaman tidak ditemukan',
    notFoundBody: 'Alamatnya mungkin salah ketik atau sudah tidak dipakai.',
    notFoundCta: 'Lihat kamar',
    unavailableHeading: 'Ketersediaan kamar sedang tidak bisa ditampilkan',
    unavailableBody:
      'Kami belum bisa memuat daftar kamar terbaru. Silakan coba lagi beberapa menit lagi.',
    lightboxZoomPhoto: (alt) => `Perbesar foto: ${alt}`,
    lightboxZoomOut: 'Perkecil',
    lightboxZoomIn: 'Perbesar',
    lightboxClose: 'Tutup',
    languageName: 'Bahasa Indonesia',
    homeTitle: (brand) => `${brand} | Katalog kamar kos`,
    homeDescription:
      'Setiap kamar dan status ketersediaannya, diperbarui langsung dari Google Sheet.',
    heroHeading: 'Kamar kos yang rasanya seperti pulang',
    photoAlt: (name) => `Suasana ${name}`,
    seeAvailableRooms: (count) => `Lihat ${count} kamar tersedia`,
    seeRooms: 'Lihat kamar',
    startingFrom: 'Mulai',
    perMonth: '/ bulan',
    pickYourRoom: 'Pilih kamarmu',
    roomsIntroEmpty: 'Belum ada data kamar. Silakan coba lagi sebentar.',
    roomsIntroFull:
      'Semua kamar sedang penuh. Kirim pesan untuk tanya kapan ada yang tersedia lagi.',
    roomsIntroAvailable: 'Semua tipe di bawah ini masih punya kamar tersedia.',
    sharedFacilitiesHeading: (count) =>
      count <= 1
        ? 'Dipakai bersama'
        : count === 2
          ? 'Dipakai bersama, di kedua lokasi'
          : 'Dipakai bersama, di semua lokasi',
    locationNotFoundTitle: (brand) => `Lokasi tidak ditemukan | ${brand}`,
    locationNotFoundHeading: 'Lokasi tidak ditemukan',
    locationNotFoundBody:
      'Halaman ini mungkin sedang dinonaktifkan. Coba lihat lokasi yang sekarang menerima penyewa.',
    locationNotFoundCta: 'Lihat lokasi',
    locationTitle: (nama, area) =>
      area ? `${nama} | Kamar kos di ${area}` : `${nama} | Kamar kos`,
    locationDescription: (available, nama, alamat) => {
      const place = alamat ? `${nama}, ${alamat}` : nama
      return `${available} kamar tersedia di ${place}. Lihat denah kamar, harga, dan fasilitas tiap tipe, lalu chat via WhatsApp.`
    },
    allLocations: 'Semua lokasi',
    roomsAvailable: 'Kamar tersedia',
    availableOf: (available, total) => `${available} dari ${total}`,
    sharedFacilities: 'Fasilitas bersama',
    onMap: 'Di peta',
    mapTitle: (nama) => `Peta ${nama}`,
    openMaps: 'Buka rute di Google Maps',
    galleryLabel: (nama) => `Foto ${nama}`,
    buildingAlt: (nama) => `Bangunan ${nama}`,
    facilityAlt: (nama, index) => `Fasilitas ${nama} ${index}`,
  },
  en: {
    skipToContent: 'Skip to content',
    loadingPage: 'Loading page',
    mainNav: 'Main',
    roomsNav: 'Rooms',
    locationsNav: 'Locations',
    footerDisclaimer:
      'Prices and availability can change, confirm via WhatsApp before visiting.',
    contactHeading: 'Have a question?',
    contactBody:
      'Pricing, minimum stay, guest rules, or anything else not on this page. Send us a message and we will reply during working hours.',
    contactMessageContext: (context) =>
      `Hi, I would like to ask about ${context}.`,
    contactMessageGeneral: 'Hi, I would like to ask about available rooms.',
    contactCta: 'Chat via WhatsApp',
    status: {
      kosong: 'Available',
      dibooking: 'Booked',
      terisi: 'Occupied',
    },
    hasNote: 'Has a note',
    notFoundHeading: 'Page not found',
    notFoundBody: 'The address may be misspelled or no longer in use.',
    notFoundCta: 'View rooms',
    unavailableHeading: 'Room availability cannot be shown right now',
    unavailableBody:
      'We cannot load the latest room list yet. Please try again in a few minutes.',
    lightboxZoomPhoto: (alt) => `Zoom photo: ${alt}`,
    lightboxZoomOut: 'Zoom out',
    lightboxZoomIn: 'Zoom in',
    lightboxClose: 'Close',
    languageName: 'English',
    homeTitle: (brand) => `${brand} | Boarding house rooms`,
    homeDescription:
      'Every room and its availability, updated straight from Google Sheets.',
    heroHeading: 'A boarding house that feels like home',
    photoAlt: (name) => `Inside ${name}`,
    seeAvailableRooms: (count) =>
      count === 1 ? 'View 1 available room' : `View ${count} available rooms`,
    seeRooms: 'View rooms',
    startingFrom: 'From',
    perMonth: '/ month',
    pickYourRoom: 'Pick your room',
    roomsIntroEmpty: 'No room data yet. Please check back shortly.',
    roomsIntroFull:
      'All rooms are full right now. Send a message to ask when rooms open up.',
    roomsIntroAvailable: 'Every type below still has rooms available.',
    sharedFacilitiesHeading: (count) =>
      count <= 1
        ? 'Shared amenities'
        : count === 2
          ? 'Shared at both locations'
          : 'Shared at every location',
    locationNotFoundTitle: (brand) => `Location not found | ${brand}`,
    locationNotFoundHeading: 'Location not found',
    locationNotFoundBody:
      'This page may have been disabled. See the locations now welcoming residents.',
    locationNotFoundCta: 'View locations',
    locationTitle: (nama, area) =>
      area ? `${nama} | Boarding house in ${area}` : `${nama} | Boarding house`,
    locationDescription: (available, nama, alamat) => {
      const place = alamat ? `${nama}, ${alamat}` : nama
      const rooms = available === 1 ? 'room' : 'rooms'
      return `${available} ${rooms} available at ${place}. See the floor map, prices and facilities for each type, then chat via WhatsApp.`
    },
    allLocations: 'All locations',
    roomsAvailable: 'Rooms available',
    availableOf: (available, total) => `${available} of ${total}`,
    sharedFacilities: 'Shared facilities',
    onMap: 'On the map',
    mapTitle: (nama) => `Map of ${nama}`,
    openMaps: 'Open directions in Google Maps',
    galleryLabel: (nama) => `Photos of ${nama}`,
    buildingAlt: (nama) => `Building ${nama}`,
    facilityAlt: (nama, index) => `${nama} facility ${index}`,
  },
}
