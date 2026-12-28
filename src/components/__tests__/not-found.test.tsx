import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { NotFound } from '#/components/not-found'

async function renderAt(path: string) {
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({ initialEntries: [path] }),
    defaultNotFoundComponent: NotFound,
    isServer: true,
  })
  await router.load()
  return {
    router,
    html: renderToStaticMarkup(<RouterProvider router={router} />),
  }
}

describe('NotFound', () => {
  it('answers an unknown address with a 404 and a way back to the rooms', async () => {
    const { router, html } = await renderAt('/tidak-ada')

    expect(router._serverResult).toMatchObject({ status: 404 })
    expect(html).toContain('Halaman tidak ditemukan')
    expect(html).toContain(
      'Alamatnya mungkin salah ketik atau sudah tidak dipakai.',
    )
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Lihat kamar<\/a>/)
  })

  it('answers an English-prefixed unknown address in English', async () => {
    const { router, html } = await renderAt('/en/tidak-ada')

    expect(router._serverResult).toMatchObject({ status: 404 })
    expect(html).toContain('Page not found')
    expect(html).toMatch(/<a[^>]*href="\/en"[^>]*>View rooms<\/a>/)
  })
})
