import { describe, expect, it } from 'vitest'
import { noStoreHeaders, sheetCacheHeaders } from '../http'

describe('CDN cache headers', () => {
  it('sends both hosts CDN headers for cached catalogue pages', () => {
    expect(sheetCacheHeaders).toEqual({
      'Vercel-CDN-Cache-Control': 'max-age=60, stale-while-revalidate=86400',
      'Netlify-CDN-Cache-Control':
        'public, max-age=60, stale-while-revalidate=86400',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    })
  })

  it('sends both hosts CDN headers for no-store pages', () => {
    expect(noStoreHeaders).toEqual({
      'Vercel-CDN-Cache-Control': 'no-store',
      'Netlify-CDN-Cache-Control': 'no-store',
      'Cache-Control': 'no-store',
    })
  })
})
