import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { BuildingWindows } from '#/components/building-windows'
import { CatalogUnavailable } from '#/components/catalog-unavailable'
import { ContactSection } from '#/components/contact-section'
import { Photo } from '#/components/photo'
import { RoomTypeCard } from '#/components/room-type-card'
import { SiteFooter } from '#/components/site-footer'
import { SiteHeader } from '#/components/site-header'
import { TypeDetailDialog } from '#/components/type-detail-dialog'
import { Button } from '#/components/ui/button'
import { loadCatalog } from '#/lib/catalog'
import { formatRupiah } from '#/lib/format'
import { noStoreHeaders, sheetCacheHeaders } from '#/lib/http'
import { resolvePhoto } from '#/lib/photo'
import { activeLokasi, homeTypesFor, sharedFacilities } from '#/lib/select'
import type { HomeType, LokasiSummary } from '#/lib/select'

export const Route = createFileRoute('/')({
  loader: () => loadCatalog(),
  headers: ({ loaderData }) =>
    loaderData == null ? noStoreHeaders : sheetCacheHeaders,
  head: ({ loaderData }) => {
    const brand = loaderData?.config.brand ?? 'Kozy'
    const description =
      loaderData?.config.tagline ??
      'Setiap kamar dan status ketersediaannya, diperbarui langsung dari Google Sheet.'
    const image = loaderData
      ? resolvePhoto(heroPhotoFor(activeLokasi(loaderData)))
      : ''
    return {
      meta: [
        { title: `${brand} | Katalog kamar kos` },
        { name: 'description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: brand },
        { property: 'og:description', content: description },
        ...(image ? [{ property: 'og:image', content: image }] : []),
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
    }
  },
  component: Home,
})

const sectionHeading =
  'text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]'

function heroPhotoFor(lokasi: Array<LokasiSummary>): string {
  return lokasi.find((item) => item.foto_urls.length > 0)?.foto_urls[0] ?? ''
}

function Home() {
  const catalog = Route.useLoaderData()
  if (!catalog) return <CatalogUnavailable />

  const { config } = catalog
  const lokasi = activeLokasi(catalog)
  const types = homeTypesFor(catalog)
  const totalKosong = lokasi.reduce((sum, item) => sum + item.kamarKosong, 0)

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader brand={config.brand} tone="lamp" />

      <main id="konten" className="flex-1">
        <Hero
          brand={config.brand}
          tagline={config.tagline}
          photo={heroPhotoFor(lokasi)}
          totalKosong={totalKosong}
          hargaMulai={types.length > 0 ? types[0].harga : 0}
        />

        <section
          id="kamar"
          className="mx-auto w-full max-w-page scroll-mt-17 px-5 py-15 sm:scroll-mt-20 sm:px-10 md:py-24"
        >
          <h2 className={sectionHeading}>Pilih kamarmu</h2>
          <p className="mt-4 max-w-[65ch] text-muted-foreground">
            {roomsIntro(types.length, totalKosong)}
          </p>
          {types.length > 0 ? (
            <RoomList types={types} fallbackNumber={config.wa_default} />
          ) : null}
        </section>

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
  tagline,
  photo,
  totalKosong,
  hargaMulai,
}: {
  brand: string
  tagline: string
  photo: string
  totalKosong: number
  hargaMulai: number
}) {
  return (
    <section className="overflow-clip bg-lamp">
      <div className="mx-auto grid w-full max-w-page gap-7.5 px-5 pt-3 pb-11 sm:px-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:pt-7 lg:pb-18">
        <div>
          {/* The em width holds the three-line break at every size. */}
          <h1 className="max-w-[6.4em] text-[2.8125rem] leading-[0.98] sm:text-6xl sm:leading-[0.98] xl:text-[4.75rem] xl:leading-[0.98]">
            Kamar kos yang rasanya seperti pulang
          </h1>
          <p className="mt-4 max-w-[33rem] text-lamp-muted text-pretty lg:mt-6 lg:text-[1.1875rem]">
            {tagline}
          </p>
          <div className="mt-6 flex flex-col gap-x-6 gap-y-3.5 sm:flex-row sm:items-center lg:mt-8 lg:max-xl:gap-x-4">
            <Button asChild size="lg" className="h-15 px-6.5 text-lg">
              <a href="#kamar">
                {totalKosong > 0
                  ? `Lihat ${totalKosong} kamar tersedia`
                  : 'Lihat kamar'}
              </a>
            </Button>
            {hargaMulai > 0 ? (
              <p>
                <span className="block text-base leading-snug text-lamp-muted">
                  Mulai
                </span>{' '}
                <span className="num block font-display text-[1.375rem] leading-tight font-bold tracking-tight whitespace-nowrap">
                  {formatRupiah(hargaMulai)} / bulan
                </span>
              </p>
            ) : null}
          </div>
        </div>

        <Photo
          src={photo}
          alt={`Suasana ${brand}`}
          width={1200}
          priority
          className="aspect-[35/33] w-full rounded-2xl shadow-2xl shadow-lamp-muted/30 sm:aspect-[16/10] lg:aspect-auto lg:h-150"
        />
      </div>
    </section>
  )
}

function roomsIntro(typeCount: number, totalKosong: number): string {
  if (typeCount === 0)
    return 'Belum ada data kamar. Silakan coba lagi sebentar.'
  if (totalKosong === 0)
    return 'Semua kamar sedang penuh. Kirim pesan untuk tanya kapan ada yang tersedia lagi.'
  return 'Semua tipe di bawah ini masih punya kamar tersedia.'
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
  const facilities = sharedFacilities(lokasi)
  if (facilities.length === 0) return null

  const pictured = lokasi.find((item) => item.foto_urls.length > 1) ?? lokasi[0]
  const photo = pictured.foto_urls[1] ?? heroPhotoFor(lokasi)

  return (
    <section className="mx-auto grid w-full max-w-page gap-8 px-5 py-15 sm:px-10 md:py-24 lg:grid-cols-[1.15fr_1fr] lg:gap-18">
      <Photo
        src={photo}
        alt={`Suasana ${pictured.nama}`}
        width={1200}
        className="aspect-[7/5] w-full rounded-2xl"
      />
      <div>
        <h2 className={sectionHeading}>
          {lokasi.length === 1 ? (
            'Dipakai bersama'
          ) : (
            <>
              Dipakai bersama,{' '}
              <span className="block">
                {lokasi.length === 2 ? 'di kedua lokasi' : 'di semua lokasi'}
              </span>
            </>
          )}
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
