import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { NotFound } from '#/components/not-found'

describe('NotFound', () => {
  it('answers an unknown address with a 404 and a way back to the rooms', async () => {
    const router = createRouter({
      routeTree: createRootRoute(),
      history: createMemoryHistory({ initialEntries: ['/tidak-ada'] }),
      defaultNotFoundComponent: NotFound,
      isServer: true,
    })
    await router.load()

    const html = renderToStaticMarkup(<RouterProvider router={router} />)

    expect(router._serverResult).toMatchObject({ status: 404 })
    expect(html).toContain('Halaman tidak ditemukan')
    expect(html).toContain(
      'Alamatnya mungkin salah ketik atau sudah tidak dipakai.',
    )
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Lihat kamar<\/a>/)
  })
})
