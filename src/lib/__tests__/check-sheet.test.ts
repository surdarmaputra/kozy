import { describe, expect, it } from 'vitest'
import { checkSheet, extractSheetId } from '../check-sheet'
import type { SheetTabs, TabResult } from '../check-sheet'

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
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]).toContain('config, lokasi, kamar')
    expect(result.errors[0]).toContain('not shared or unreachable')
    expect(result.errors[0]).toContain('HTTP 404')
  })

  it('treats an HTML sign-in page as not shared or unreachable', () => {
    const html: TabResult = {
      ok: true,
      csv: '<!DOCTYPE html><html><body>Sign in</body></html>',
    }
    const result = checkSheet(
      validTabs({ config: html, lokasi: html, kamar: html }),
    )
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]).toContain('not shared or unreachable')
    expect(result.errors[0]).toContain('HTML')
  })

  it('detects a missing tab by its headers when gviz returns another tab', () => {
    const result = checkSheet(
      validTabs({ kamar: { ok: true, csv: VALID_CONFIG } }),
    )
    expect(result.errors).toContain(
      'kamar: tab is missing or renamed (expected columns: kode, lokasi_slug, lantai, luas_m2, tipe, harga_bulanan, status, fasilitas, foto_urls, catatan, aktif)',
    )
  })

  it('reports each missing required column', () => {
    const headers = LOKASI_HEADERS.filter((header) => header !== 'aktif')
    const row = VALID_LOKASI_ROW.slice(0, -1)
    const result = checkSheet(
      validTabs({ lokasi: { ok: true, csv: csv(headers, [row]) } }),
    )
    expect(result.errors).toEqual(['lokasi: missing required column "aktif"'])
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
    expect(result.errors).toContain('lokasi row 3: nama')
    expect(result.counts.lokasi).toBe(1)
  })

  it('reports duplicate slugs with the tab and row number', () => {
    const lokasi = csv(LOKASI_HEADERS, [VALID_LOKASI_ROW, VALID_LOKASI_ROW])
    const result = checkSheet(validTabs({ lokasi: { ok: true, csv: lokasi } }))
    expect(result.errors).toContain(
      'lokasi row 3: duplicate slug "melati" (first used on row 2)',
    )
  })

  it('reports kamar lokasi_slug with no matching lokasi slug', () => {
    const row = [...VALID_KAMAR_ROW]
    row[1] = 'mawar'
    const result = checkSheet(
      validTabs({ kamar: { ok: true, csv: csv(KAMAR_HEADERS, [row]) } }),
    )
    expect(result.errors).toContain(
      'kamar row 2: lokasi_slug "mawar" has no matching slug in the lokasi tab',
    )
  })

  it.each([
    ['empty', '', 'wa_default is empty'],
    [
      'not starting with 62',
      '+6280000000000',
      'wa_default must start with 62 (got "+6280000000000")',
    ],
    [
      'still the placeholder',
      '6280000000000',
      'wa_default is still the placeholder 6280000000000',
    ],
  ])(
    'reports wa_default %s with the tab and row number',
    (_label, value, expected) => {
      const config = csv(CONFIG_HEADERS, [
        ['brand', 'Kos Melati'],
        ['tagline', 'Kamar nyaman'],
        ['wa_default', value],
        ['alamat_kantor', 'Jl. Contoh No. 1'],
      ])
      const result = checkSheet(
        validTabs({ config: { ok: true, csv: config } }),
      )
      expect(result.errors).toEqual([`config row 4: ${expected}`])
    },
  )

  it('reports a missing wa_default row', () => {
    const config = csv(CONFIG_HEADERS, [
      ['brand', 'Kos Melati'],
      ['tagline', 'Kamar nyaman'],
      ['alamat_kantor', 'Jl. Contoh No. 1'],
    ])
    const result = checkSheet(validTabs({ config: { ok: true, csv: config } }))
    expect(result.errors).toEqual([
      'config: wa_default row is missing or empty',
    ])
  })

  it('treats a missing denah tab as a note, not an error', () => {
    const result = checkSheet(
      validTabs({ denah: { ok: true, csv: VALID_CONFIG } }),
    )
    expect(result.errors).toEqual([])
    expect(result.notes).toContain('denah: tab not found, skipped (optional)')
    expect(result.counts.denah).toBe(0)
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
