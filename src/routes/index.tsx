import { createFileRoute } from '@tanstack/react-router'
import {
  HomeRoute,
  homeHead,
  homeHeaders,
  loadHome,
} from '#/routes/{-$locale}/index'

/** Unprefixed home URL. Shares the loader and page with the locale route so
 *  existing internal links and bookmarks keep their `/` href. */
export const Route = createFileRoute('/')({
  loader: () => loadHome({}),
  headers: ({ loaderData }) => homeHeaders(loaderData),
  head: ({ loaderData }) => homeHead(loaderData),
  component: LegacyHome,
})

function LegacyHome() {
  const data = Route.useLoaderData()
  return <HomeRoute data={data} />
}
