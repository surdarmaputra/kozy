import { describe, expect, it } from 'vitest'
import { csvToRecords, parseCsv } from '../csv'
import {
  canonicalConfigKey,
  canonicalRecords,
  denahRowSchema,
  kamarSchema,
  lokasiSchema,
  parseRows,
} from '../schema'
import {
  activeLokasi,
  floorPlansFor,
  groupByFloor,
  homeTypesFor,
  roomTypesFor,
  roomsFor,
  sharedFacilities,
  tipeSlug,
} from '../select'
import { resolvePhoto } from '../photo'
import { waLinkForRoom } from '../wa'
import type { Catalog } from '../schema'

describe('parseCsv', () => {
  it('keeps commas and newlines that live inside quoted cells', () => {
    const rows = parseCsv('a,"b,c","line1\nline2"\n1,2,3')
    expect(rows[0]).toEqual(['a', 'b,c', 'line1\nline2'])
    expect(rows[1]).toEqual(['1', '2', '3'])
  })

  it('unescapes doubled quotes', () => {
    expect(parseCsv('"say ""hi"""')[0]).toEqual(['say "hi"'])
  })
})

describe('csvToRecords', () => {
  it('normalises header casing and drops blank lines', () => {
    const records = csvToRecords('Kode, Status \nA1, kosong \n\n')
    expect(records).toEqual([{ kode: 'A1', status: 'kosong' }])
  })

  it('strips the optional marker from headers in any casing', () => {
    const records = csvToRecords('Nama (Opsional), Alamat (optional)\nA, B\n')
    expect(records).toEqual([{ nama: 'A', alamat: 'B' }])
  })
})

describe('kamarSchema', () => {
  const row = {
    kode: 'A1',
    lokasi_slug: 'Pogung-Baru',
    lantai: '2',
    luas_m2: '14',
    tipe: ' Deluxe AC ',
    harga_bulanan: 'Rp 1.450.000',
    status: ' KOSONG ',
    fasilitas: 'AC, Lemari , ',
    foto_urls: '',
    catatan: '',
    aktif: 'TRUE',
  }

  it('coerces the shapes a human actually types into a Sheet', () => {
    const kamar = kamarSchema.parse(row)
    expect(kamar.harga_bulanan).toBe(1450000)
    expect(kamar.status).toBe('kosong')
    expect(kamar.tipe).toBe('Deluxe AC')
    expect(kamar.lokasi_slug).toBe('pogung-baru')
    expect(kamar.fasilitas).toEqual(['AC', 'Lemari'])
  })

  it('falls back to terisi for an unknown status rather than dropping the row', () => {
    expect(kamarSchema.parse({ ...row, status: 'renovasi' }).status).toBe(
      'terisi',
    )
  })

  it.each([
    ['1.250.000', 1250000],
    ['1,250,000', 1250000],
    ['1,250', 1250],
    ['1.250', 1250],
    ['1.250,50', 1250.5],
    ['1,250.50', 1250.5],
    ['Rp 1.450.000', 1450000],
  ])('parses the price %s as %d', (value, expected) => {
    expect(
      kamarSchema.parse({ ...row, harga_bulanan: value }).harga_bulanan,
    ).toBe(expected)
  })

  it('parses blank lantai as null, not 0', () => {
    expect(kamarSchema.parse({ ...row, lantai: ' ' }).lantai).toBeNull()
  })

  it('shows a row when aktif is missing and hides a blank aktif cell', () => {
    const { aktif: _drop, ...withoutAktif } = row
    expect(kamarSchema.parse(withoutAktif).aktif).toBe(true)
    expect(kamarSchema.parse({ ...row, aktif: '' }).aktif).toBe(false)
  })
})

describe('lokasiSchema', () => {
  it('parses coordinates with a dot always as a decimal point', () => {
    const lokasi = lokasiSchema.parse({
      slug: 'melati',
      nama: 'Kos Melati',
      lat: '-8.6478',
      lng: '115.138',
    })
    expect(lokasi.lat).toBe(-8.6478)
    expect(lokasi.lng).toBe(115.138)
  })

  it('keeps the second-language columns and their English aliases', () => {
    const [record] = canonicalRecords('lokasi', [
      {
        slug: 'melati',
        nama: 'Kos Melati',
        description: 'Dekat pantai',
        description_id: 'Dekat pantai',
        description_en: 'Near the beach',
        facilities: 'Wi-Fi',
        facilities_en: 'Wi-Fi, Parking',
        active: 'TRUE',
      },
    ])
    const lokasi = lokasiSchema.parse(record)
    expect(lokasi.deskripsi).toBe('Dekat pantai')
    expect(lokasi.deskripsi_id).toBe('Dekat pantai')
    expect(lokasi.deskripsi_en).toBe('Near the beach')
    expect(lokasi.fasilitas).toEqual(['Wi-Fi'])
    expect(lokasi.fasilitas_en).toEqual(['Wi-Fi', 'Parking'])
  })
})

describe('kamar translations', () => {
  it('keeps the second-language columns and their English aliases', () => {
    const [record] = canonicalRecords('kamar', [
      {
        code: 'A1',
        location_slug: 'melati',
        status: 'kosong',
        type: 'Standard',
        type_id: 'Standard',
        type_en: 'Standard Room',
        notes: 'Dekat pintu',
        notes_id: 'Dekat pintu',
        notes_en: 'Near the door',
        facilities: 'Kasur',
        facilities_en: 'Bed, Wardrobe',
      },
    ])
    const room = kamarSchema.parse(record)
    expect(room.tipe_en).toBe('Standard Room')
    expect(room.tipe_id).toBe('Standard')
    expect(room.catatan_id).toBe('Dekat pintu')
    expect(room.catatan_en).toBe('Near the door')
    expect(room.fasilitas_en).toEqual(['Bed', 'Wardrobe'])
  })
})

describe('English aliases', () => {
  it('canonicalises lokasi columns and values before zod', () => {
    const skipped: Array<string> = []
    const indo = lokasiSchema.parse({
      slug: 'melati',
      nama: 'Kos Melati',
      alamat: 'Jl. Melati No. 1',
      deskripsi: 'Dekat pantai',
      fasilitas: 'Wi-Fi, AC',
      nomor_wa: '628123',
      aktif: 'TRUE',
    })
    const [record] = canonicalRecords('lokasi', [
      {
        slug: 'melati',
        name: 'Kos Melati',
        address: 'Jl. Melati No. 1',
        description: 'Dekat pantai',
        facilities: 'Wi-Fi, AC',
        whatsapp: '628123',
        active: 'TRUE',
      },
    ])
    expect(parseRows(lokasiSchema, [record], 'lokasi', skipped)[0]).toEqual(
      indo,
    )
  })

  it('canonicalises kamar columns and status values before zod', () => {
    const skipped: Array<string> = []
    const indo = kamarSchema.parse({
      kode: 'A1',
      lokasi_slug: 'melati',
      lantai: '2',
      luas_m2: '12',
      tipe: 'Deluxe AC',
      harga_bulanan: '1500000',
      status: 'kosong',
      fasilitas: 'AC, Kasur',
      catatan: 'Dekat pintu',
      aktif: 'TRUE',
    })
    const [record] = canonicalRecords('kamar', [
      {
        code: 'A1',
        location_slug: 'Melati',
        floor: '2',
        size_m2: '12',
        type: 'Deluxe AC',
        monthly_price: '1500000',
        status: 'available',
        facilities: 'AC, Kasur',
        notes: 'Dekat pintu',
        active: 'TRUE',
      },
    ])
    expect(parseRows(kamarSchema, [record], 'kamar', skipped)[0]).toEqual(indo)
  })

  it('canonicalises denah columns, direction and plan markers before zod', () => {
    const skipped: Array<string> = []
    const indo = denahRowSchema.parse({
      lokasi_slug: 'melati',
      lantai: '1',
      baris: '2',
      sel: 'pintu, A1, lorong, .',
      arah: 'utara',
    })
    const [record] = canonicalRecords('denah', [
      {
        location_slug: 'melati',
        floor: '1',
        row: '2',
        cells: 'door, A1, corridor, .',
        direction: 'north',
      },
    ])
    expect(parseRows(denahRowSchema, [record], 'denah', skipped)[0]).toEqual(
      indo,
    )
  })

  it('canonicalises config keys and strips optional markers', () => {
    expect(canonicalConfigKey('whatsapp (opsional)')).toBe('wa_default')
    expect(canonicalConfigKey('office_address')).toBe('alamat_kantor')
    expect(canonicalConfigKey('main_language')).toBe('bahasa')
    expect(canonicalConfigKey('currency')).toBe('mata_uang')
    expect(canonicalConfigKey('main_color')).toBe('warna_utama')
    expect(canonicalConfigKey('accent_color')).toBe('warna_aksen')
    expect(canonicalConfigKey('headline')).toBe('judul_utama')
    expect(canonicalConfigKey('rooms_heading_en')).toBe('judul_kamar_en')
    expect(canonicalConfigKey('availability_heading')).toBe(
      'judul_ketersediaan',
    )
    expect(canonicalConfigKey('contact_heading')).toBe('judul_kontak')
    expect(canonicalConfigKey('contact_text_id')).toBe('teks_kontak_id')
  })
})

describe('parseRows', () => {
  it('skips only the invalid rows', () => {
    const skipped: Array<string> = []
    const result = parseRows(
      lokasiSchema,
      [
        { slug: 'seturan', nama: 'Kozy Seturan' },
        { slug: '', nama: 'Tanpa slug' },
        { slug: 'pogung', nama: 'Kozy Pogung' },
      ],
      'lokasi',
      skipped,
    )
    expect(result.map((item) => item.slug)).toEqual(['seturan', 'pogung'])
    expect(skipped).toHaveLength(1)
    expect(skipped[0]).toContain('row 3')
  })
})

describe('resolvePhoto', () => {
  it('rewrites a Drive share link to the thumbnail endpoint', () => {
    expect(
      resolvePhoto(
        'https://drive.google.com/file/d/1AbCdEfGhIjK/view?usp=sharing',
        800,
      ),
    ).toBe('https://drive.google.com/thumbnail?id=1AbCdEfGhIjK&sz=w800')
  })

  it('leaves other hosts alone', () => {
    expect(resolvePhoto('https://picsum.photos/seed/x/800/600')).toBe(
      'https://picsum.photos/seed/x/800/600',
    )
  })
})

function catalogFixture(): Catalog {
  const skipped: Array<string> = []
  return {
    config: {
      brand: 'Kozy',
      tagline: '',
      wa_default: '628111',
      alamat_kantor: '',
    },
    lokasi: parseRows(
      lokasiSchema,
      [
        {
          slug: 'seturan',
          nama: 'Kozy Seturan',
          nomor_wa: '62822',
          aktif: 'TRUE',
        },
        { slug: 'lama', nama: 'Kozy Lama', aktif: 'FALSE' },
      ],
      'lokasi',
      skipped,
    ),
    kamar: parseRows(
      kamarSchema,
      [
        {
          kode: 'S12',
          lokasi_slug: 'seturan',
          lantai: '1',
          harga_bulanan: '1290000',
          status: 'kosong',
          luas_m2: '15',
          tipe: 'Standard AC',
          fasilitas: 'AC, Lemari, Kulkas',
        },
        {
          kode: 'S21',
          lokasi_slug: 'seturan',
          lantai: '2',
          harga_bulanan: '1850000',
          status: 'kosong',
          luas_m2: '18',
          tipe: 'Deluxe',
          fasilitas: 'AC, Lemari',
        },
        {
          kode: 'S11',
          lokasi_slug: 'seturan',
          lantai: '1',
          harga_bulanan: '990000',
          status: 'terisi',
          luas_m2: '15',
          tipe: 'Standard AC',
          fasilitas: 'AC, Lemari',
        },
        {
          kode: 'X1',
          lokasi_slug: 'seturan',
          lantai: '1',
          harga_bulanan: '500000',
          status: 'kosong',
          aktif: 'FALSE',
        },
      ],
      'kamar',
      skipped,
    ),
    denah: parseRows(
      denahRowSchema,
      [
        {
          lokasi_slug: 'seturan',
          lantai: '1',
          baris: '2',
          sel: 's11, lorong, WC',
          arah: 'utara',
        },
        {
          lokasi_slug: 'seturan',
          lantai: '1',
          baris: '1',
          sel: 'pintu, ., .',
        },
      ],
      'denah',
      skipped,
    ),
    source: 'seed',
    fetchedAt: '',
    skipped,
  }
}

describe('selectors', () => {
  it('hides inactive rows and quotes the cheapest available room', () => {
    const [seturan, ...rest] = activeLokasi(catalogFixture())
    expect(rest).toHaveLength(0)
    expect(seturan.kamarTotal).toBe(3)
    expect(seturan.kamarKosong).toBe(2)
    expect(seturan.hargaMulai).toBe(1290000)
  })

  it('groups rooms by floor in ascending order', () => {
    const floors = groupByFloor(roomsFor(catalogFixture(), 'seturan'))
    expect(floors.map((floor) => floor.lantai)).toEqual([1, 2])
    expect(floors[0].rooms.map((room) => room.kode)).toEqual(['S11', 'S12'])
  })

  it('sorts rooms and floors with a blank lantai last', () => {
    const skipped: Array<string> = []
    const rooms = parseRows(
      kamarSchema,
      [
        { kode: 'B1', lokasi_slug: 'x', lantai: '2', status: 'kosong' },
        { kode: 'N1', lokasi_slug: 'x', lantai: '', status: 'kosong' },
        { kode: 'A1', lokasi_slug: 'x', lantai: '1', status: 'kosong' },
      ],
      'kamar',
      skipped,
    )
    const catalog: Catalog = {
      ...catalogFixture(),
      lokasi: parseRows(
        lokasiSchema,
        [{ slug: 'x', nama: 'Kozy X' }],
        'lokasi',
        skipped,
      ),
      kamar: rooms,
      denah: [],
    }
    const ordered = roomsFor(catalog, 'x')
    expect(ordered.map((room) => room.kode)).toEqual(['A1', 'B1', 'N1'])
    expect(ordered[2].lantai).toBeNull()
    expect(groupByFloor(ordered).map((floor) => floor.lantai)).toEqual([
      1,
      2,
      null,
    ])
  })
})

describe('denahRowSchema', () => {
  it('coerces the shapes a human types and splits sel into ordered tokens', () => {
    const row = denahRowSchema.parse({
      lokasi_slug: ' Sanur-Kauh ',
      lantai: ' 2 ',
      baris: '1',
      sel: 'A1, A2 , lorong, . ',
      arah: ' Utara ',
    })
    expect(row.lokasi_slug).toBe('sanur-kauh')
    expect(row.lantai).toBe(2)
    expect(row.sel).toEqual(['A1', 'A2', 'lorong', '.'])
    expect(row.arah).toBe('utara')
  })

  it('keeps a quoted sel cell that contains a comma intact', () => {
    const [record] = csvToRecords(
      'lokasi_slug,lantai,baris,sel\nx,1,1,"A1, A2, Ruang, Tunggu"',
    )
    expect(denahRowSchema.parse(record).sel).toEqual([
      'A1',
      'A2',
      'Ruang',
      'Tunggu',
    ])
  })

  it('drops an unrecognised arah to empty rather than failing the row', () => {
    expect(
      denahRowSchema.parse({ lokasi_slug: 'x', sel: 'A1', arah: 'atas' }).arah,
    ).toBe('')
  })

  it('skips a denah row with no lokasi_slug and keeps its neighbours', () => {
    const skipped: Array<string> = []
    const rows = parseRows(
      denahRowSchema,
      [
        { lokasi_slug: 'x', lantai: '1', baris: '1', sel: 'A1' },
        { lokasi_slug: '', lantai: '1', baris: '2', sel: 'A2' },
      ],
      'denah',
      skipped,
    )
    expect(rows).toHaveLength(1)
    expect(skipped[0]).toContain('denah row 3')
  })
})

describe('floorPlansFor', () => {
  it('builds one drawing per drawn floor, rows in baris order, with its arah', () => {
    const plans = floorPlansFor(catalogFixture(), 'seturan')
    expect(plans.map((plan) => plan.lantai)).toEqual([1])
    expect(plans[0].arah).toBe('utara')
    expect(plans[0].rows).toHaveLength(2)
    expect(plans[0].rows[0].map((cell) => cell.kind)).toEqual([
      'marker',
      'gap',
      'gap',
    ])
  })

  it('resolves a room token case-insensitively and passes other tokens through as spots', () => {
    const [floor] = floorPlansFor(catalogFixture(), 'seturan')
    const second = floor.rows[1]
    expect(second[0]).toMatchObject({ kind: 'room' })
    expect(second[0]).toHaveProperty('room.kode', 'S11')
    expect(second[1]).toEqual({ kind: 'marker', marker: 'lorong' })
    expect(second[2]).toEqual({ kind: 'spot', label: 'WC' })
  })

  it('lists an active room the drawing left out under unmapped, never hiding it', () => {
    const [floor] = floorPlansFor(catalogFixture(), 'seturan')
    expect(floor.unmapped.map((room) => room.kode)).toEqual(['S12'])
  })

  it('returns nothing when the location has no denah rows', () => {
    expect(
      floorPlansFor({ ...catalogFixture(), denah: [] }, 'seturan'),
    ).toEqual([])
  })

  it('does not throw when denah is absent on a recalled old copy', () => {
    const catalog = catalogFixture()
    delete (catalog as { denah?: unknown }).denah
    expect(floorPlansFor(catalog, 'seturan')).toEqual([])
  })
})

describe('roomTypesFor', () => {
  it('groups by the type name typed in the Sheet, vacancies then cheapest first', () => {
    const types = roomTypesFor(catalogFixture(), 'seturan')
    expect(types.map((type) => type.slug)).toEqual(['standard-ac', 'deluxe'])
  })

  it('counts vacancies per type and keeps inactive rooms out', () => {
    const standard = roomTypesFor(catalogFixture(), 'seturan').find(
      (type) => type.slug === 'standard-ac',
    )!
    expect(standard.rooms).toHaveLength(2)
    expect(standard.kosong).toBe(1)
    expect(standard.hargaMin).toBe(990000)
    expect(standard.hargaMax).toBe(1290000)
  })

  it('lists only facilities every room of the type has, never the union', () => {
    const standard = roomTypesFor(catalogFixture(), 'seturan').find(
      (type) => type.slug === 'standard-ac',
    )!
    expect(standard.fasilitas).toEqual(['AC', 'Lemari'])
  })
})

/** Two active locations built from the rows a test cares about. */
function homeFixture(
  kamar: Array<Record<string, string>>,
  lokasi: Array<Record<string, string>> = [
    { slug: 'canggu', nama: 'Kozy Canggu' },
    { slug: 'sanur', nama: 'Kozy Sanur' },
  ],
): Catalog {
  const skipped: Array<string> = []
  return {
    ...catalogFixture(),
    lokasi: parseRows(lokasiSchema, lokasi, 'lokasi', skipped),
    kamar: parseRows(kamarSchema, kamar, 'kamar', skipped),
  }
}

describe('homeTypesFor', () => {
  const room = (
    kode: string,
    lokasi_slug: string,
    tipe: string,
    harga_bulanan: string,
    status: string,
  ) => ({ kode, lokasi_slug, tipe, harga_bulanan, status })
  const read = (catalog: Catalog) =>
    homeTypesFor(catalog).map(({ lokasi, tipe, harga }) => [
      lokasi.slug,
      tipe.nama,
      harga,
    ])

  it('lists types with a vacancy across locations, cheapest then by name', () => {
    const catalog = homeFixture([
      room('C1', 'canggu', 'Studio', '2000000', 'kosong'),
      room('C2', 'canggu', 'Standard', '900000', 'terisi'),
      room('C3', 'canggu', 'Standard', '1200000', 'kosong'),
      room('S1', 'sanur', 'Deluxe', '2000000', 'kosong'),
      room('S2', 'sanur', 'Standard', '800000', 'dibooking'),
    ])
    expect(read(catalog)).toEqual([
      ['canggu', 'Standard', 1200000],
      ['sanur', 'Deluxe', 2000000],
      ['canggu', 'Studio', 2000000],
    ])
  })

  it('returns every type when nothing is available anywhere', () => {
    const catalog = homeFixture([
      room('C1', 'canggu', 'Studio', '2000000', 'terisi'),
      room('S1', 'sanur', 'Standard', '800000', 'dibooking'),
    ])
    expect(read(catalog)).toEqual([
      ['sanur', 'Standard', 800000],
      ['canggu', 'Studio', 2000000],
    ])
  })

  it('puts an unpriced type last and never quotes a taken room for it', () => {
    const catalog = homeFixture([
      room('C1', 'canggu', 'Studio', '', 'kosong'),
      room('C2', 'canggu', 'Studio', '500000', 'terisi'),
      room('S1', 'sanur', 'Standard', '800000', 'kosong'),
      room('S2', 'sanur', 'Standard', '', 'kosong'),
    ])
    expect(read(catalog)).toEqual([
      ['sanur', 'Standard', 800000],
      ['canggu', 'Studio', 0],
    ])
  })

  it('works with one location and leaves inactive rows out', () => {
    expect(read(catalogFixture())).toEqual([
      ['seturan', 'Standard AC', 1290000],
      ['seturan', 'Deluxe', 1850000],
    ])
  })
})

describe('sharedFacilities', () => {
  const shared = (...fasilitas: Array<string>) =>
    sharedFacilities(
      activeLokasi(
        homeFixture(
          [],
          fasilitas.map((list, index) => ({
            slug: `l${index}`,
            nama: `Kozy ${index}`,
            fasilitas: list,
          })),
        ),
      ),
    )

  it('keeps only what every location has, ignoring case', () => {
    expect(
      shared('Dapur bersama, Mesin cuci, Rooftop', 'mesin cuci, Dapur Bersama'),
    ).toEqual(['Dapur bersama', 'Mesin cuci'])
  })

  it('drops the Wi-Fi speed only when the locations differ', () => {
    expect(shared('Wi-Fi 200 Mbps', 'Wi-Fi 100 Mbps')).toEqual(['Wi-Fi'])
    expect(shared('Wi-Fi', 'Wi-Fi 100 Mbps')).toEqual(['Wi-Fi'])
    expect(shared('Wi-Fi 100 Mbps', 'wi-fi 100 mbps')).toEqual([
      'Wi-Fi 100 Mbps',
    ])
  })

  it('returns the full list for one location and nothing for none', () => {
    expect(shared('Wi-Fi 200 Mbps, Rooftop')).toEqual([
      'Wi-Fi 200 Mbps',
      'Rooftop',
    ])
    expect(shared()).toEqual([])
  })

  it('returns nothing when a location shares nothing', () => {
    expect(shared('Rooftop', '')).toEqual([])
  })
})

describe('tipeSlug', () => {
  it('makes a url segment out of a free-text type name', () => {
    expect(tipeSlug('Deluxe AC')).toBe('deluxe-ac')
    expect(tipeSlug('  Tipe A / Pojok ')).toBe('tipe-a-pojok')
  })
})

describe('waLinkForRoom', () => {
  it('prefills the room code, location and price and prefers the location number', () => {
    const catalog = catalogFixture()
    const link = waLinkForRoom(
      catalog.lokasi[0],
      catalog.kamar[0],
      catalog.config.wa_default,
    )
    expect(link.startsWith('https://wa.me/62822?text=')).toBe(true)
    const message = decodeURIComponent(link.split('text=')[1])
    expect(message).toContain('S12')
    expect(message).toContain('Kozy Seturan')
    expect(message).toContain('1.290.000')
  })
})
