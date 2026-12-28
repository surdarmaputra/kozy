import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { ArrowLeft, Check, MapPin } from 'lucide-react'
import { CatalogUnavailable } from '#/components/catalog-unavailable'
import { ContactSection } from '#/components/contact-section'
import { Lightbox } from '#/components/lightbox'
import { Photo } from '#/components/photo'
import { RoomPicker } from '#/components/room-picker'
import { SiteFooter } from '#/components/site-footer'
import { SiteHeader } from '#/components/site-header'
import {
  SiteProvider,
  mainLocale,
  siteSettings,
  useSite,
} from '#/components/site-provider'
import { Button } from '#/components/ui/button'
import { loadCatalog } from '#/lib/catalog'
import { noStoreHeaders, sheetCacheHeaders } from '#/lib/http'
import { resolveLocale } from '#/lib/i18n/locale'
import { sharedText } from '#/lib/i18n/shared'
import {
  activeLokasi,
  findLokasi,
  floorPlansFor,
  roomTypesFor,
  roomsFor,
} from '#/lib/select'
import { themeVars } from '#/lib/theme'
import { cn } from '#/lib/utils'
import type { Locale } from '#/lib/i18n/locale'
import type { Catalog } from '#/lib/schema'

export type LocationLoaderData = { catalog: Catalog | null; locale: Locale }

export async function loadLocation(params: {
  locale?: string
  slug: string
}): Promise<LocationLoaderData> {
  const catalog = await loadCatalog()
  const main = mainLocale(siteSettings(catalog?.config))
  const locale = resolveLocale(params.locale, main)
  if (locale === null)
    throw redirect({
      to: '/locations/$slug',
      params: { slug: params.slug },
    })
  return { catalog, locale }
}

export function locationHeaders(loaderData: LocationLoaderData | undefined) {
  return loaderData?.catalog == null ? noStoreHeaders : sheetCacheHeaders
}

export function locationHead(
  loaderData: LocationLoaderData | undefined,
  slug: string,
) {
  const catalog = loaderData?.catalog ?? null
  const locale = loaderData?.locale ?? 'id'
  const text = sharedText[locale]
  const lokasi = catalog ? findLokasi(catalog, slug) : undefined
  const brand = catalog?.config.brand ?? 'Kozy'
  const settings = siteSettings(catalog?.config)
  const themeColor = themeVars(settings.warna_utama)['--night'] ?? '#123b2f'
  if (!lokasi)
    return {
      meta: [
        { title: text.locationNotFoundTitle(brand) },
        { name: 'theme-color', content: themeColor },
      ],
    }

  const rooms = catalog ? roomsFor(catalog, lokasi.slug) : []
  const kosong = rooms.filter((room) => room.status === 'kosong').length
  const area = lokasi.alamat.split(',')[0]?.trim() ?? ''
  const title = text.locationTitle(lokasi.nama, area)
  const description = text.locationDescription(
    kosong,
    lokasi.nama,
    lokasi.alamat,
  )

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { name: 'theme-color', content: themeColor },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      ...(lokasi.foto_urls[0]
        ? [{ property: 'og:image' as const, content: lokasi.foto_urls[0] }]
        : []),
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }
}

export const Route = createFileRoute('/{-$locale}/locations/$slug/')({
  loader: ({ params }) => loadLocation(params),
  headers: ({ loaderData }) => locationHeaders(loaderData),
  head: ({ loaderData, params }) => locationHead(loaderData, params.slug),
  component: LokasiDetail,
})

export function LocationRoute({
  data,
  slug,
}: {
  data: LocationLoaderData
  slug: string
}) {
  if (!data.catalog) return <CatalogUnavailable locale={data.locale} />

  return (
    <SiteProvider catalog={data.catalog} locale={data.locale}>
      <LokasiPage catalog={data.catalog} slug={slug} />
    </SiteProvider>
  )
}

function LokasiDetail() {
  const data = Route.useLoaderData()
  const { slug } = Route.useParams()
  return <LocationRoute data={data} slug={slug} />
}

function LokasiPage({ catalog, slug }: { catalog: Catalog; slug: string }) {
  const { locale, localeParam, price } = useSite()
  const text = sharedText[locale]
  const lokasi = findLokasi(catalog, slug)

  if (!lokasi) {
    return (
      <div className="flex min-h-[100dvh] flex-col">
        <SiteHeader brand={catalog.config.brand} tone="lamp" />
        <main id="konten" className="flex flex-1 items-center bg-lamp">
          <div className="mx-auto w-full max-w-page px-5 py-15 sm:px-10 md:py-24">
            <h1 className="max-w-[12ch] text-[2.8125rem] leading-[0.98] md:text-[4.75rem] md:leading-[0.98]">
              {text.locationNotFoundHeading}
            </h1>
            <p className="mt-5 max-w-[45ch] text-lamp-muted">
              {text.locationNotFoundBody}
            </p>
            <Button asChild className="mt-8 h-13 px-6 text-base">
              <Link to="/{-$locale}" params={{ locale: localeParam }}>
                {text.locationNotFoundCta}
              </Link>
            </Button>
          </div>
        </main>
        <SiteFooter config={catalog.config} lokasi={activeLokasi(catalog)} />
      </div>
    )
  }

  const rooms = roomsFor(catalog, lokasi.slug)
  const types = roomTypesFor(catalog, lokasi.slug)
  const plans = floorPlansFor(catalog, lokasi.slug)
  const available = rooms.filter((room) => room.status === 'kosong')
  const prices = (available.length > 0 ? available : rooms)
    .map((room) => room.harga_bulanan)
    .filter((item) => item > 0)
  const hargaMulai = prices.length > 0 ? Math.min(...prices) : 0
  const waNumber = lokasi.nomor_wa || catalog.config.wa_default

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader brand={catalog.config.brand} tone="lamp" />

      <main id="konten" className="flex-1">
        <section className="bg-lamp">
          <div className="mx-auto w-full max-w-page px-5 pt-2 pb-12 sm:px-10 md:pt-4 md:pb-18">
            <Link
              to="/{-$locale}"
              params={{ locale: localeParam }}
              className="-ml-1 inline-flex h-11 items-center gap-1.5 rounded-sm px-1 text-sm font-medium text-lamp-muted decoration-2 underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {text.allLocations}
            </Link>

            <div className="mt-4 flex flex-col gap-6 md:mt-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
              <div className="min-w-0">
                <h1 className="text-[2.8125rem] leading-[0.98] break-words md:text-[4.75rem] md:leading-[0.98]">
                  {lokasi.nama}
                </h1>
                <p className="mt-4 flex max-w-[60ch] items-start gap-2 text-lamp-muted">
                  <MapPin className="mt-1 size-5 shrink-0" aria-hidden />
                  {lokasi.alamat}
                </p>
              </div>

              <dl className="flex shrink-0 flex-wrap gap-x-10 gap-y-4 lg:pb-1">
                {hargaMulai > 0 ? (
                  <div>
                    <dt className="text-sm text-lamp-muted">
                      {text.startingFrom}
                    </dt>
                    <dd className="num font-display text-[1.375rem] leading-tight font-bold tracking-tight">
                      {price(hargaMulai)} {text.perMonth}
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-sm text-lamp-muted">
                    {text.roomsAvailable}
                  </dt>
                  <dd className="num font-display text-[1.375rem] leading-tight font-bold tracking-tight">
                    {text.availableOf(available.length, rooms.length)}
                  </dd>
                </div>
              </dl>
            </div>

            <Gallery photos={lokasi.foto_urls} nama={lokasi.nama} />
          </div>
        </section>

        {lokasi.deskripsi || lokasi.fasilitas.length > 0 ? (
          <section className="mx-auto grid w-full max-w-page gap-10 px-5 pt-15 sm:px-10 md:grid-cols-[1.3fr_1fr] md:gap-16 md:pt-24">
            {lokasi.deskripsi ? (
              <p className="max-w-[60ch] text-lg leading-relaxed text-pretty">
                {lokasi.deskripsi}
              </p>
            ) : null}

            {lokasi.fasilitas.length > 0 ? (
              <div>
                <h2 className="text-[1.5625rem] leading-tight">
                  {text.sharedFacilities}
                </h2>
                <ul className="mt-3 grid grid-cols-2 gap-x-6">
                  {lokasi.fasilitas.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 border-b py-3"
                    >
                      <Check
                        className="size-5 shrink-0 text-primary-hover"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        <section className="mx-auto w-full max-w-page px-5 py-15 sm:px-10 md:py-24">
          <RoomPicker
            types={types}
            rooms={rooms}
            plans={plans}
            lokasi={lokasi}
            fallbackNumber={catalog.config.wa_default}
          />
        </section>

        {lokasi.lat !== 0 && lokasi.lng !== 0 ? (
          <section className="mx-auto w-full max-w-page px-5 pb-15 sm:px-10 md:pb-24">
            <h2 className="text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]">
              {text.onMap}
            </h2>
            <div className="mt-7 overflow-hidden rounded-xl bg-muted">
              <iframe
                title={text.mapTitle(lokasi.nama)}
                src={`https://www.google.com/maps?q=${lokasi.lat},${lokasi.lng}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[320px] w-full border-0 sm:h-[420px]"
              />
            </div>
            {lokasi.gmaps_url ? (
              <Button asChild variant="secondary" className="mt-5 h-12 px-5">
                <a href={lokasi.gmaps_url} target="_blank" rel="noreferrer">
                  {text.openMaps}
                </a>
              </Button>
            ) : null}
          </section>
        ) : null}
      </main>

      <ContactSection waNumber={waNumber} context={lokasi.nama} />
      <SiteFooter config={catalog.config} lokasi={activeLokasi(catalog)} />
    </div>
  )
}

/** One list for both layouts: a swipeable row on a phone, with the next photo
 *  peeking in so it reads as swipeable, and a grid led by the first photo from
 *  `sm` up. The row bleeds to the screen edge and scrolls inside itself. */
function Gallery({ photos, nama }: { photos: Array<string>; nama: string }) {
  const { locale } = useSite()
  const text = sharedText[locale]
  if (photos.length === 0) return null

  return (
    <ul
      aria-label={text.galleryLabel(nama)}
      className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 py-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:p-0 md:mt-10"
    >
      {photos.map((photo, index) => {
        const alt =
          index === 0 ? text.buildingAlt(nama) : text.facilityAlt(nama, index)
        return (
          <li
            key={photo}
            className={cn(
              'shrink-0 snap-start',
              photos.length === 1
                ? 'w-full sm:col-span-3'
                : 'w-[86%] sm:w-auto',
              index === 0 && photos.length > 1 && 'sm:col-span-2 sm:row-span-2',
              index === 1 && photos.length === 2 && 'sm:row-span-2',
            )}
          >
            <Lightbox
              src={photo}
              alt={alt}
              className={cn(
                'h-full rounded-xl',
                index === 0 && 'sm:rounded-2xl',
              )}
            >
              <Photo
                src={photo}
                alt={alt}
                width={index === 0 ? 1400 : 700}
                priority={index === 0}
                className={cn(
                  'aspect-[4/3] h-full w-full',
                  photos.length === 1 && 'sm:aspect-[2/1]',
                )}
              />
            </Lightbox>
          </li>
        )
      })}
    </ul>
  )
}
