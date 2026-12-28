import { describe, expect, it } from 'vitest'
import {
  checkSheet,
  extractSheetId,
  formatProblem,
  problemCodes,
} from '../check-sheet'
import type {
  SheetProblem,
  SheetProblemCode,
  SheetTabs,
  TabResult,
} from '../check-sheet'

const CONFIG_HEADERS = ['key', 'value']
const LOKASI_HEADERS = [
  'slug',
  'nama',
  'alamat',
  'gmaps_url',
  'lat',
  'lng',
  'deskripsi',
  'fasilitas',
  'nomor_wa',
  'foto_urls',
  'aktif',
]
const KAMAR_HEADERS = [
  'kode',
  'lokasi_slug',
  'lantai',
  'luas_m2',
  'tipe',
  'harga_bulanan',
  'status',
  'fasilitas',
  'foto_urls',
  'catatan',
  'aktif',
]
const DENAH_HEADERS = ['lokasi_slug', 'lantai', 'baris', 'sel', 'arah']

function csv(headers: Array<string>, rows: Array<Array<string>>): string {
  return [headers, ...rows]
    .map((row) =>
      row
        .map((cell) =>
          /[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell,
        )
        .join(','),
    )
    .join('\n')
}

const VALID_LOKASI_ROW = [
  'melati',
  'Kos Melati',
  'Jl. Contoh No. 1',
  '',
  '',
  '',
  '',
  'Wi-Fi',
  '',
  '',
  'TRUE',
]
const VALID_KAMAR_ROW = [
  'A1',
  'melati',
  '1',
  '12',
  'Standard',
  '1500000',
  'kosong',
  'Kasur',
  '',
  '',
  'TRUE',
]

const VALID_CONFIG = csv(CONFIG_HEADERS, [
  ['brand', 'Kos Melati'],
  ['tagline', 'Kamar nyaman'],
  ['wa_default', '6200000000001'],
  ['alamat_kantor', 'Jl. Contoh No. 1'],
])
const VALID_LOKASI = csv(LOKASI_HEADERS, [VALID_LOKASI_ROW])
const VALID_KAMAR = csv(KAMAR_HEADERS, [VALID_KAMAR_ROW])
const VALID_DENAH = csv(DENAH_HEADERS, [['melati', '1', '1', 'A1, .', 'utara']])

function validTabs(overrides: Partial<SheetTabs> = {}): SheetTabs {
  return {
    config: { ok: true, csv: VALID_CONFIG },
    lokasi: { ok: true, csv: VALID_LOKASI },
    kamar: { ok: true, csv: VALID_KAMAR },
    denah: { ok: true, csv: VALID_DENAH },
    ...overrides,
  }
}

describe('checkSheet', () => {
  it('accepts a valid sheet and reports counts', () => {
    const result = checkSheet(validTabs())
    expect(result.errors).toEqual([])
    expect(result.notes).toEqual([])
    expect(result.counts).toEqual({ lokasi: 1, kamar: 1, denah: 1 })
  })

  it('reports a sheet that is not shared or unreachable', () => {
    const unreachable: TabResult = { ok: false, error: 'HTTP 404' }
    const result = checkSheet({
      config: unreachable,
      lokasi: unreachable,
      kamar: unreachable,
      denah: unreachable,
    })
    expect(result.errors).toEqual([
      { tab: 'config, lokasi', code: 'tab_unreachable', value: 'HTTP 404' },
    ])
    expect(result.errors).toHaveLength(1)
    const text = formatProblem(result.errors[0], 'en')
    expect(text).toContain('config, lokasi')
    expect(text).toContain('not shared or unreachable')
    expect(text).toContain('HTTP 404')
  })

  it('treats an HTML sign-in page as not shared or unreachable', () => {
    const html: TabResult = {
      ok: true,
      csv: '<!DOCTYPE html><html><body>Sign in</body></html>',
    }
    const result = checkSheet(
      validTabs({ config: html, lokasi: html, kamar: html }),
    )
    expect(result.errors).toEqual([{ tab: 'config, lokasi', code: 'tab_html' }])
    expect(result.errors).toHaveLength(1)
    expect(formatProblem(result.errors[0], 'en')).toContain('HTML')
  })

  it('treats a missing kamar tab as a note when gviz returns another tab', () => {
    const result = checkSheet(
      validTabs({ kamar: { ok: true, csv: VALID_CONFIG } }),
    )
    expect(result.errors).toEqual([])
    expect(result.notes).toEqual([
      { tab: 'kamar', code: 'optional_tab_missing' },
    ])
    expect(result.counts.kamar).toBe(0)
  })

  it('reports an HTML body on kamar as unreachable', () => {
    const html: TabResult = {
      ok: true,
      csv: '<!DOCTYPE html><html><body>Sign in</body></html>',
    }
    const result = checkSheet(validTabs({ kamar: html }))
    expect(result.errors).toEqual([{ tab: 'kamar', code: 'tab_html' }])
    expect(formatProblem(result.errors[0], 'en')).toContain(
      'Google returned an HTML page instead of CSV',
    )
  })

  it('reports a missing required tab by its headers when gviz returns another tab', () => {
    const result = checkSheet(
      validTabs({ lokasi: { ok: true, csv: VALID_CONFIG } }),
    )
    expect(result.errors).toEqual([
      { tab: 'lokasi', code: 'tab_missing', value: 'slug, nama' },
    ])
  })

  it('reports missing required columns and ignores optional ones', () => {
    const lokasi = csv(['slug', 'alamat'], [['melati', 'Jl. Contoh No. 1']])
    const result = checkSheet(validTabs({ lokasi: { ok: true, csv: lokasi } }))
    expect(result.errors).toEqual([
      { tab: 'lokasi', column: 'nama', code: 'missing_column' },
    ])
  })

  it('accepts a minimal sheet with only the required columns', () => {
    const lokasi = csv(['slug', 'nama'], [['melati', 'Kos Melati']])
    const kamar = csv(
      ['kode', 'lokasi_slug', 'status'],
      [['A1', 'melati', 'kosong']],
    )
    const result = checkSheet(
      validTabs({
        lokasi: { ok: true, csv: lokasi },
        kamar: { ok: true, csv: kamar },
        denah: { ok: true, csv: '' },
      }),
    )
    expect(result.errors).toEqual([])
    expect(result.counts).toEqual({ lokasi: 1, kamar: 1, denah: 0 })
    expect(result.notes).toContainEqual({
      tab: 'denah',
      code: 'optional_tab_missing',
    })
  })

  it('accepts the same sheet written in English', () => {
    const config = csv(CONFIG_HEADERS, [
      ['brand', 'Kos Melati'],
      ['tagline', 'Kamar nyaman'],
      ['whatsapp', '14155552671'],
      ['office_address', 'Jl. Contoh No. 1'],
      ['main_language', 'english'],
      ['currency', 'USD'],
      ['main_color', '#ffaa00'],
      ['accent_color', '#112233'],
    ])
    const lokasi = csv(
      [
        'slug',
        'name',
        'address',
        'gmaps_url',
        'lat',
        'lng',
        'description (optional)',
        'facilities',
        'whatsapp',
        'photo_urls',
        'active',
      ],
      [
        [
          'melati',
          'Kos Melati',
          'Jl. Contoh No. 1',
          '',
          '',
          '',
          '',
          'Wi-Fi',
          '',
          '',
          'TRUE',
        ],
      ],
    )
    const kamar = csv(
      [
        'code',
        'location_slug',
        'floor',
        'size_m2',
        'type',
        'monthly_price',
        'status',
        'facilities',
        'photo_urls',
        'notes',
        'active',
      ],
      [
        [
          'A1',
          'melati',
          '1',
          '12',
          'Standard',
          '1500000',
          'available',
          'Kasur',
          '',
          '',
          'TRUE',
        ],
      ],
    )
    const denah = csv(
      ['location_slug', 'floor', 'row', 'cells', 'direction'],
      [['melati', '1', '1', 'door, A1, .', 'north']],
    )
    const result = checkSheet({
      config: { ok: true, csv: config },
      lokasi: { ok: true, csv: lokasi },
      kamar: { ok: true, csv: kamar },
      denah: { ok: true, csv: denah },
    })
    expect(result.errors).toEqual([])
    expect(result.notes).toEqual([])
    expect(result.counts).toEqual({ lokasi: 1, kamar: 1, denah: 1 })
  })

  it('names tabs and columns as an English sheet spells them', () => {
    const config = csv(CONFIG_HEADERS, [
      ['brand', 'Kos Melati'],
      ['whatsapp', '08123456789'],
    ])
    const lokasi = csv(['slug', 'name'], [['melati', 'Kos Melati']])
    const kamar = csv(
      ['code', 'location_slug', 'status'],
      [['A1', 'cangu', 'available']],
    )
    const result = checkSheet({
      config: { ok: true, csv: config },
      lokasi: { ok: true, csv: lokasi },
      kamar: { ok: true, csv: kamar },
      denah: { ok: true, csv: '' },
    })
    expect(result.errors).toEqual([
      {
        tab: 'config',
        row: 3,
        column: 'whatsapp',
        code: 'wa_default_country_code',
        value: '08123456789',
      },
      {
        tab: 'rooms',
        row: 2,
        column: 'location_slug',
        code: 'unknown_lokasi_slug',
        value: 'cangu',
      },
    ])
    expect(formatProblem(result.errors[1], 'id')).toBe(
      'rooms baris 2: location_slug "cangu" tidak ada di tab locations. Samakan dengan kolom slug.',
    )
    expect(formatProblem(result.errors[1], 'en')).toBe(
      'rooms row 2: location_slug "cangu" is not in the locations tab. Match it with the slug column.',
    )
    expect(result.notes).toContainEqual({
      tab: 'floor_plan',
      code: 'optional_tab_missing',
    })
  })

  it('reports rows that fail the zod schemas with the tab and row number', () => {
    const lokasi = csv(LOKASI_HEADERS, [
      VALID_LOKASI_ROW,
      [
        'mawar',
        '',
        'Jl. Contoh No. 2',
        '',
        '',
        '',
        '',
        'Wi-Fi',
        '',
        '',
        'TRUE',
      ],
    ])
    const result = checkSheet(validTabs({ lokasi: { ok: true, csv: lokasi } }))
    expect(result.errors).toContainEqual({
      tab: 'lokasi',
      row: 3,
      column: 'nama',
      code: 'required_cell',
    })
    expect(result.counts.lokasi).toBe(1)
  })

  it('reports duplicate slugs with the tab and row number', () => {
    const lokasi = csv(LOKASI_HEADERS, [VALID_LOKASI_ROW, VALID_LOKASI_ROW])
    const result = checkSheet(validTabs({ lokasi: { ok: true, csv: lokasi } }))
    expect(result.errors).toContainEqual({
      tab: 'lokasi',
      row: 3,
      column: 'slug',
      code: 'duplicate_slug',
      value: 'melati',
    })
  })

  it('reports kamar lokasi_slug with no matching lokasi slug', () => {
    const row = [...VALID_KAMAR_ROW]
    row[1] = 'mawar'
    const result = checkSheet(
      validTabs({ kamar: { ok: true, csv: csv(KAMAR_HEADERS, [row]) } }),
    )
    expect(result.errors).toContainEqual({
      tab: 'kamar',
      row: 2,
      column: 'lokasi_slug',
      code: 'unknown_lokasi_slug',
      value: 'mawar',
    })
  })

  it('reports every wa_default problem with the tab and row number', () => {
    const cases: Array<[string, SheetProblemCode, string | undefined]> = [
      ['', 'wa_default_empty', undefined],
      ['08123456789', 'wa_default_country_code', '08123456789'],
      ['6212345', 'wa_default_length', '6212345'],
      ['1234567890123456', 'wa_default_length', '1234567890123456'],
      ['6280000000000', 'wa_default_placeholder', '6280000000000'],
    ]
    for (const [value, code, expectedValue] of cases) {
      const config = csv(CONFIG_HEADERS, [
        ['brand', 'Kos Melati'],
        ['tagline', 'Kamar nyaman'],
        ['wa_default', value],
        ['alamat_kantor', 'Jl. Contoh No. 1'],
      ])
      const result = checkSheet(
        validTabs({ config: { ok: true, csv: config } }),
      )
      const expected: SheetProblem = {
        tab: 'config',
        row: 4,
        column: 'wa_default',
        code,
        ...(expectedValue === undefined ? {} : { value: expectedValue }),
      }
      expect(result.errors).toEqual([expected])
    }
  })

  it('accepts a WhatsApp number with any country code', () => {
    const config = csv(CONFIG_HEADERS, [
      ['brand', 'Kos Melati'],
      ['wa_default', '+1 415-555-2671'],
      ['alamat_kantor', 'Jl. Contoh No. 1'],
    ])
    const result = checkSheet(validTabs({ config: { ok: true, csv: config } }))
    expect(result.errors).toEqual([])
  })

  it('reports invalid colours, currency and language', () => {
    const config = csv(CONFIG_HEADERS, [
      ['brand', 'Kos Melati'],
      ['wa_default', '6200000000001'],
      ['bahasa', 'fr'],
      ['mata_uang', 'RUPIAH'],
      ['warna_utama', 'red'],
      ['warna_aksen', '#12345'],
    ])
    const result = checkSheet(validTabs({ config: { ok: true, csv: config } }))
    expect(result.errors).toEqual([
      {
        tab: 'config',
        row: 4,
        column: 'bahasa',
        code: 'invalid_bahasa',
        value: 'fr',
      },
      {
        tab: 'config',
        row: 5,
        column: 'mata_uang',
        code: 'invalid_currency',
        value: 'RUPIAH',
      },
      {
        tab: 'config',
        row: 6,
        column: 'warna_utama',
        code: 'invalid_color',
        value: 'red',
      },
      {
        tab: 'config',
        row: 7,
        column: 'warna_aksen',
        code: 'invalid_color',
        value: '#12345',
      },
    ])
  })

  it('reports a missing wa_default row', () => {
    const config = csv(CONFIG_HEADERS, [
      ['brand', 'Kos Melati'],
      ['tagline', 'Kamar nyaman'],
      ['alamat_kantor', 'Jl. Contoh No. 1'],
    ])
    const result = checkSheet(validTabs({ config: { ok: true, csv: config } }))
    expect(result.errors).toEqual([
      { tab: 'config', column: 'wa_default', code: 'wa_default_missing' },
    ])
  })

  it('treats a missing denah tab as a note, not an error', () => {
    const result = checkSheet(
      validTabs({ denah: { ok: true, csv: VALID_CONFIG } }),
    )
    expect(result.errors).toEqual([])
    expect(result.notes).toContainEqual({
      tab: 'denah',
      code: 'optional_tab_missing',
    })
    expect(result.counts.denah).toBe(0)
  })
})

describe('formatProblem', () => {
  it('formats a problem with the tab and column spelled as the sheet does', () => {
    const problem: SheetProblem = {
      tab: 'kamar',
      row: 5,
      column: 'lokasi_slug',
      code: 'unknown_lokasi_slug',
      value: 'cangu',
    }
    expect(formatProblem(problem, 'id')).toBe(
      'kamar baris 5: lokasi_slug "cangu" tidak ada di tab lokasi. Samakan dengan kolom slug.',
    )
    expect(formatProblem(problem, 'en')).toBe(
      'kamar row 5: lokasi_slug "cangu" is not in the lokasi tab. Match it with the slug column.',
    )
  })

  it('has a plain ID and EN sentence for every problem code', () => {
    for (const code of problemCodes) {
      const problem: SheetProblem = {
        tab: 'kamar',
        row: 5,
        column: 'lokasi_slug',
        code,
        value: 'x',
      }
      for (const locale of ['id', 'en'] as const) {
        const text = formatProblem(problem, locale)
        expect(text.trim()).not.toBe('')
        expect(text).not.toContain('—')
        expect(text).not.toContain('undefined')
      }
    }
  })
})

describe('extractSheetId', () => {
  it('accepts a raw id or a Google Sheets link', () => {
    expect(extractSheetId('test-sheet-id')).toBe('test-sheet-id')
    expect(
      extractSheetId(
        'https://docs.google.com/spreadsheets/d/test-sheet-id/edit?usp=sharing',
      ),
    ).toBe('test-sheet-id')
  })
})
