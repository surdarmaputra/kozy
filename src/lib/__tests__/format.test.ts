import { describe, expect, it } from 'vitest'
import { formatPrice, formatRupiah } from '../format'

describe('formatPrice', () => {
  it('defaults to Indonesian rupiah', () => {
    expect(formatPrice(1250000)).toBe('Rp 1.250.000')
    expect(formatRupiah(1250000)).toBe('Rp 1.250.000')
  })

  it('formats English prices in the configured currency', () => {
    expect(formatPrice(1250000, 'en', 'IDR')).toBe('IDR 1,250,000')
    expect(formatPrice(1500, 'en', 'USD')).toBe('$1,500')
  })

  it('falls back to rupiah when the currency code is invalid', () => {
    expect(formatPrice(1250000, 'id', 'rupiah')).toBe('Rp 1.250.000')
    expect(formatPrice(1250000, 'en', 'XYZ')).toBe('IDR 1,250,000')
  })

  it('asks the visitor to enquire when there is no price', () => {
    expect(formatPrice(0)).toBe('Tanya kami')
    expect(formatPrice(-10, 'id')).toBe('Tanya kami')
    expect(formatPrice(Number.NaN, 'en')).toBe('Ask us')
    expect(formatPrice(0, 'en', 'USD')).toBe('Ask us')
  })
})
