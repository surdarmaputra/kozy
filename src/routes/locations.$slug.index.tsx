import { createFileRoute } from '@tanstack/react-router'
import {
  LocationRoute,
  loadLocation,
  locationHead,
  locationHeaders,
} from '#/routes/{-$locale}/locations.$slug.index'

/** Unprefixed location URL. Shares the loader and page with the locale route
 *  so existing internal links and bookmarks keep their href. */
export const Route = createFileRoute('/locations/$slug/')({
  loader: ({ params }) => loadLocation({ slug: params.slug }),
  headers: ({ loaderData }) => locationHeaders(loaderData),
  head: ({ loaderData, params }) => locationHead(loaderData, params.slug),
  component: LegacyLocation,
})

function LegacyLocation() {
  const data = Route.useLoaderData()
  const { slug } = Route.useParams()
  return <LocationRoute data={data} slug={slug} />
}
