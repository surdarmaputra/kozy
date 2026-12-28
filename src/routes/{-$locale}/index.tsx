import { useState } from 'react'
import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { BuildingWindows } from '#/components/building-windows'
import { CatalogUnavailable } from '#/components/catalog-unavailable'
import { ContactSection } from '#/components/contact-section'
import { Photo } from '#/components/photo'
import { RoomTypeCard } from '#/components/room-type-card'
import { SiteFooter } from '#/components/site-footer'
import { SiteHeader } from '#/components/site-header'
import {
  SiteProvider,
  mainLocale,
  siteSettings,
  useSite,
} from '#/components/site-provider'
import { TypeDetailDialog } from '#/components/type-detail-dialog'
import { Button } from '#/components/ui/button'
import { loadCatalog } from '#/lib/catalog'
import { noStoreHeaders, sheetCacheHeaders } from '#/lib/http'
import { homeText } from '#/lib/i18n/home'
import { resolveLocale } from '#/lib/i18n/locale'
import { sharedText } from '#/lib/i18n/shared'
import { localizeCatalog } from '#/lib/localize'
import { resolvePhoto } from '#/lib/photo'
import { activeLokasi, homeTypesFor, sharedFacilities } from '#/lib/select'
import { themeVars } from '#/lib/theme'
import { cn } from '#/lib/utils'
import type { Locale } from '#/lib/i18n/locale'
import type { HomeType, LokasiSummary } from '#/lib/select'
import type { Catalog } from '#/lib/schema'

export type HomeLoaderData = { catalog: Catalog | null; locale: Locale }

export async function loadHome(params: {
  locale?: string
}): Promise<HomeLoaderData> {
  const catalog = await loadCatalog()
  const main = mainLocale(siteSettings(catalog?.config))
  const locale = resolveLocale(params.locale, main)
  if (locale === null) throw redirect({ to: '/' })
  return { catalog, locale }
}

export function homeHeaders(loaderData: HomeLoaderData | undefined) {
  return loaderData?.catalog == null ? noStoreHeaders : sheetCacheHeaders
}

export function homeHead(loaderData: HomeLoaderData | undefined) {
  const locale = loaderData?.locale ?? 'id'
  const catalog = loaderData?.catalog
    ? localizeCatalog(loaderData.catalog, locale)
    : null
  const text = sharedText[locale]
  const brand = catalog?.config.brand ?? 'Kozy'
  const description = catalog?.config.tagline.trim() || text.homeDescription
  const image = catalog ? resolvePhoto(heroPhotoFor(activeLokasi(catalog))) : ''
  const settings = siteSettings(catalog?.config)
  const themeColor = themeVars(settings.warna_utama)['--night'] ?? '#123b2f'
  return {
    meta: [
      { title: text.homeTitle(brand) },
      { name: 'description', content: description },
      { name: 'theme-color', content: themeColor },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: brand },
      { property: 'og:description', content: description },
      ...(image ? [{ property: 'og:image', content: image }] : []),
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }
}

export const Route = createFileRoute('/{-$locale}/')({
  loader: ({ params }) => loadHome(params),
  headers: ({ loaderData }) => homeHeaders(loaderData),
  head: ({ loaderData }) => homeHead(loaderData),
  component: Home,
})

const sectionHeading =
  'text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]'

function heroPhotoFor(lokasi: Array<LokasiSummary>): string {
  return lokasi.find((item) => item.foto_urls.length > 0)?.foto_urls[0] ?? ''
}

export function HomeRoute({ data }: { data: HomeLoaderData }) {
  if (!data.catalog) return <CatalogUnavailable locale={data.locale} />
  const catalog = localizeCatalog(data.catalog, data.locale)

  return (
    <SiteProvider catalog={catalog} locale={data.locale}>
      <HomePage catalog={catalog} />
    </SiteProvider>
  )
}

function Home() {
  const data = Route.useLoaderData()
  return <HomeRoute data={data} />
}

function HomePage({ catalog }: { catalog: Catalog }) {
  const { locale, hasRooms } = useSite()
  const text = sharedText[locale]
  const { config } = catalog
  const lokasi = activeLokasi(catalog)
  const types = homeTypesFor(catalog)
  const totalKosong = lokasi.reduce((sum, item) => sum + item.kamarKosong, 0)
  const showRooms = hasRooms && types.length > 0
  const intro =
    types.length === 0
      ? text.roomsIntroEmpty
      : totalKosong === 0
        ? text.roomsIntroFull
        : text.roomsIntroAvailable
  const heading = config.judul_utama?.trim() || text.heroHeading
  const roomsHeading = config.judul_kamar?.trim() || text.pickYourRoom
  const singleLocation = lokasi.length === 1 ? lokasi[0] : null

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader brand={config.brand} tone="lamp" />

      <main id="konten" className="flex-1">
        <Hero
          brand={config.brand}
          heading={heading}
          tagline={config.tagline}
          photo={heroPhotoFor(lokasi)}
          totalKosong={totalKosong}
          hargaMulai={types.length > 0 ? types[0].harga : 0}
          hasRooms={showRooms}
          singleLocationSlug={singleLocation?.slug ?? null}
        />

        {showRooms ? (
          <section
            id="kamar"
            className="mx-auto w-full max-w-page scroll-mt-17 px-5 py-15 sm:scroll-mt-20 sm:px-10 md:py-24"
          >
            <h2 className={sectionHeading}>{roomsHeading}</h2>
            <p className="mt-4 max-w-[65ch] text-muted-foreground">{intro}</p>
            <RoomList types={types} fallbackNumber={config.wa_default} />
          </section>
        ) : null}

        <div id="locations" className="scroll-mt-17 sm:scroll-mt-20">
          <BuildingWindows catalog={catalog} />
        </div>

        <SharedFacilities lokasi={lokasi} />
      </main>

      <ContactSection waNumber={config.wa_default} />
      <SiteFooter config={config} lokasi={lokasi} />
    </div>
  )
}

function Hero({
  brand,
  heading,
  tagline,
  photo,
  totalKosong,
  hargaMulai,
  hasRooms,
  singleLocationSlug,
}: {
  brand: string
  heading: string
  tagline: string
  photo: string
  totalKosong: number
  hargaMulai: number
  hasRooms: boolean
  singleLocationSlug: string | null
}) {
  const { locale, localeParam, price } = useSite()
  const text = sharedText[locale]
  const home = homeText[locale]
  const hasPhoto = photo.trim() !== ''

  return (
    <section className="overflow-clip bg-lamp">
      <div
        className={cn(
          'mx-auto grid w-full max-w-page gap-7.5 px-5 pt-3 pb-11 sm:px-10 lg:pt-7 lg:pb-18',
          hasPhoto && 'lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12',
        )}
      >
        <div className="min-w-0">
          {/* The em width holds the three-line break at every size. */}
          <h1 className="max-w-[6.4em] text-[2.8125rem] leading-[0.98] break-words sm:text-6xl sm:leading-[0.98] xl:text-[4.75rem] xl:leading-[0.98]">
            {heading}
          </h1>
          <p className="mt-4 max-w-[33rem] text-lamp-muted text-pretty lg:mt-6 lg:text-[1.1875rem]">
            {tagline}
          </p>
          <div className="mt-6 flex flex-col gap-x-6 gap-y-3.5 sm:flex-row sm:items-center lg:mt-8 lg:max-xl:gap-x-4">
            {hasRooms ? (
              <Button asChild size="lg" className="h-15 px-6.5 text-lg">
                <a href="#kamar">
                  {totalKosong > 0
                    ? text.seeAvailableRooms(totalKosong)
                    : text.seeRooms}
                </a>
              </Button>
            ) : singleLocationSlug ? (
              <Button asChild size="lg" className="h-15 px-6.5 text-lg">
                <Link
                  to="/{-$locale}/locations/$slug"
                  params={{ slug: singleLocationSlug, locale: localeParam }}
                >
                  {home.viewLocation}
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="h-15 px-6.5 text-lg">
                <a href="#locations">{home.viewLocation}</a>
              </Button>
            )}
            {hargaMulai > 0 ? (
              <p>
                <span className="block text-base leading-snug text-lamp-muted">
                  {text.startingFrom}
                </span>{' '}
                <span className="num block font-display text-[1.375rem] leading-tight font-bold tracking-tight whitespace-nowrap">
                  {price(hargaMulai)} {text.perMonth}
                </span>
              </p>
            ) : null}
          </div>
        </div>

        {hasPhoto ? (
          <Photo
            src={photo}
            alt={text.photoAlt(brand)}
            width={1200}
            priority
            className="aspect-[35/33] w-full rounded-2xl shadow-2xl shadow-lamp-muted/30 sm:aspect-[16/10] lg:aspect-auto lg:h-150"
          />
        ) : null}
      </div>
    </section>
  )
}

function RoomList({
  types,
  fallbackNumber,
}: {
  types: Array<HomeType>
  fallbackNumber: string
}) {
  const [selected, setSelected] = useState<HomeType | null>(null)

  return (
    <>
      <ul className="mt-9 grid gap-x-7 gap-y-10 md:mt-10 md:grid-cols-2 md:gap-y-11 xl:grid-cols-6">
        {types.map((item, index) => {
          const featured = index < 2
          return (
            <li
              key={`${item.lokasi.slug}/${item.tipe.slug}`}
              className={featured ? 'xl:col-span-3' : 'xl:col-span-2'}
            >
              <RoomTypeCard
                item={item}
                fallbackNumber={fallbackNumber}
                featured={featured}
                onShowDetail={() => setSelected(item)}
              />
            </li>
          )
        })}
      </ul>
      <TypeDetailDialog
        tipe={selected?.tipe ?? null}
        lokasi={(selected ?? types[0]).lokasi}
        fallbackNumber={fallbackNumber}
        onClose={() => setSelected(null)}
      />
    </>
  )
}

function SharedFacilities({ lokasi }: { lokasi: Array<LokasiSummary> }) {
  const { locale } = useSite()
  const text = sharedText[locale]
  const facilities = sharedFacilities(lokasi)
  if (facilities.length === 0) return null

  const pictured = lokasi.find((item) => item.foto_urls.length > 1) ?? lokasi[0]
  const photo = pictured.foto_urls[1] ?? heroPhotoFor(lokasi)
  const hasPhoto = photo.trim() !== ''

  return (
    <section
      className={cn(
        'mx-auto grid w-full max-w-page gap-8 px-5 py-15 sm:px-10 md:py-24',
        hasPhoto && 'lg:grid-cols-[1.15fr_1fr] lg:gap-18',
      )}
    >
      {hasPhoto ? (
        <Photo
          src={photo}
          alt={text.photoAlt(pictured.nama)}
          width={1200}
          className="aspect-[7/5] w-full rounded-2xl"
        />
      ) : null}
      <div>
        <h2 className={sectionHeading}>
          {text.sharedFacilitiesHeading(lokasi.length)}
        </h2>
        <ul className="mt-5 lg:mt-6">
          {facilities.map((name) => (
            <li
              key={name}
              className="flex items-center gap-3.5 border-b border-border py-3.5 text-lg"
            >
              <Check
                className="size-5 shrink-0 text-primary-hover"
                aria-hidden
              />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
