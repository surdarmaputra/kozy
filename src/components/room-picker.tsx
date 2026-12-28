'use client'

import { useState } from 'react'
import { MessageCircle, StickyNote } from 'lucide-react'
import { Lightbox } from '#/components/lightbox'
import { Photo } from '#/components/photo'
import { RoomDetailDialog } from '#/components/room-detail-dialog'
import { RoomMap } from '#/components/room-map'
import { useSite } from '#/components/site-provider'
import { TypeDetailDialog } from '#/components/type-detail-dialog'
import { Button } from '#/components/ui/button'
import { locationText } from '#/lib/i18n/location'
import { sharedText } from '#/lib/i18n/shared'
import { cn } from '#/lib/utils'
import { waLinkForLokasi, waLinkForType } from '#/lib/wa'
import type { Kamar, Lokasi } from '#/lib/schema'
import type { FloorPlan, RoomType } from '#/lib/select'

const FACILITY_LIMIT = 6

/**
 * One section instead of two, and one journey instead of a separate page. The
 * type list is the control for the floor map beside it: pick a type, the map
 * highlights where it sits, the summary carries its price and facilities. Both
 * "Lihat detail" on the summary and a tap on any lit room open the same detail
 * dialog. Nothing to scroll between, nothing to navigate away to. On a phone
 * the type list is a scrolling row above the map; from `lg` it is a rail on the
 * left that stays in view while the floors scroll past. A location with one
 * room type skips the selector and shows that type's summary directly.
 */
export function RoomPicker({
  types,
  rooms,
  plans,
  lokasi,
  fallbackNumber,
}: {
  types: Array<RoomType>
  rooms: Array<Kamar>
  plans: Array<FloorPlan>
  lokasi: Lokasi
  fallbackNumber: string
}) {
  const { locale } = useSite()
  const lt = locationText[locale]
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [detailRoom, setDetailRoom] = useState<Kamar | null>(null)
  const [detailType, setDetailType] = useState<RoomType | null>(null)

  if (types.length === 0) return null

  const multiType = types.length > 1
  const active = multiType
    ? (types.find((tipe) => tipe.slug === activeSlug) ?? null)
    : types[0]
  const totalKosong = types.reduce((sum, tipe) => sum + tipe.kosong, 0)
  const canChat = (lokasi.nomor_wa || fallbackNumber).trim() !== ''
  const hasPlans = plans.some((plan) =>
    rooms.some((room) => room.lantai === plan.lantai),
  )

  return (
    <div>
      <h2 className="text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]">
        {lt.roomsHeading}
      </h2>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        {lt.roomsIntro({
          hasPlans,
          multiType,
          canChat,
        })}
      </p>

      <div
        className={cn(
          'mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:mt-10',
          multiType && 'lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-16',
        )}
      >
        {multiType ? (
          <div
            role="group"
            aria-label={lt.chooseTypeLabel}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:-mx-10 sm:px-10 lg:sticky lg:top-26 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:p-0"
          >
            <TypeOption
              label={lt.allTypes}
              caption={lt.typeAvailable(totalKosong, rooms.length)}
              active={active === null}
              hasNote={false}
              onClick={() => setActiveSlug(null)}
            />
            {types.map((tipe) => (
              <TypeOption
                key={tipe.slug}
                label={tipe.nama}
                caption={lt.typeAvailable(tipe.kosong, tipe.rooms.length)}
                active={tipe.slug === active?.slug}
                hasNote={tipe.rooms.some((room) => room.catatan !== '')}
                onClick={() => setActiveSlug(tipe.slug)}
              />
            ))}
          </div>
        ) : null}

        <div>
          {active ? (
            <TypeSummary
              tipe={active}
              lokasi={lokasi}
              fallbackNumber={fallbackNumber}
              onShowDetail={() => setDetailType(active)}
            />
          ) : (
            <LokasiPrompt lokasi={lokasi} fallbackNumber={fallbackNumber} />
          )}
          <RoomMap
            rooms={rooms}
            plans={plans}
            highlight={active?.slug}
            highlightLabel={active?.nama}
            onSelectRoom={setDetailRoom}
          />
        </div>
      </div>

      <RoomDetailDialog
        room={detailRoom}
        lokasi={lokasi}
        fallbackNumber={fallbackNumber}
        onClose={() => setDetailRoom(null)}
      />
      <TypeDetailDialog
        tipe={detailType}
        lokasi={lokasi}
        fallbackNumber={fallbackNumber}
        onClose={() => setDetailType(null)}
      />
    </div>
  )
}

function TypeOption({
  label,
  caption,
  active,
  hasNote,
  onClick,
}: {
  label: string
  caption: string
  active: boolean
  hasNote: boolean
  onClick: () => void
}) {
  const { locale } = useSite()
  const lt = locationText[locale]

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 cursor-pointer rounded-lg px-4 py-3 text-left transition-colors duration-200 ease-home lg:w-full',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        active
          ? 'bg-night text-night-foreground'
          : 'bg-secondary text-secondary-foreground hover:bg-lit',
      )}
    >
      <span className="flex items-center gap-1.5 font-semibold whitespace-nowrap lg:justify-between">
        {label}
        {hasNote ? (
          <span title={lt.hasNoteTitle} aria-hidden>
            <StickyNote className="size-4" />
          </span>
        ) : null}
      </span>
      <span
        className={cn(
          'num block text-sm whitespace-nowrap',
          active ? 'text-night-muted' : 'text-muted-foreground',
        )}
      >
        {caption}
      </span>
    </button>
  )
}

/** Before a type is picked there is still one tap to WhatsApp, carrying the
 *  location. Picking a type swaps this for the type's own summary. */
function LokasiPrompt({
  lokasi,
  fallbackNumber,
}: {
  lokasi: Lokasi
  fallbackNumber: string
}) {
  const { locale, currency } = useSite()
  const lt = locationText[locale]
  const href = waLinkForLokasi(lokasi, fallbackNumber, { locale, currency })
  if (!href) return null

  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-[40ch] text-muted-foreground">
        {lt.askPrompt(lokasi.nama)}
      </p>
      <WhatsAppButton href={href} />
    </div>
  )
}

function WhatsAppButton({ href }: { href: string }) {
  const { locale } = useSite()
  const text = sharedText[locale]
  if (!href) return null

  return (
    <Button asChild className="h-12 has-[>svg]:px-5">
      <a href={href} target="_blank" rel="noreferrer">
        <MessageCircle aria-hidden />
        {text.contactCta}
      </a>
    </Button>
  )
}

function TypeSummary({
  tipe,
  lokasi,
  fallbackNumber,
  onShowDetail,
}: {
  tipe: RoomType
  lokasi: Lokasi
  fallbackNumber: string
  onShowDetail: () => void
}) {
  const { locale, currency, price } = useSite()
  const lt = locationText[locale]
  const text = sharedText[locale]
  const shown = tipe.fasilitas.slice(0, FACILITY_LIMIT)
  const hidden = tipe.fasilitas.length - shown.length
  const alt = lt.roomPhotoAlt(tipe.nama, lokasi.nama)
  const href = waLinkForType(lokasi, tipe, fallbackNumber, {
    locale,
    currency,
  })
  const facts: Array<string> = []
  if (tipe.luasMax > 0)
    facts.push(`${formatRange(tipe.luasMin, tipe.luasMax)} m²`)
  facts.push(lt.typeAvailable(tipe.kosong, tipe.rooms.length))
  const hasPhoto = tipe.foto.trim() !== ''

  return (
    <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
      {hasPhoto ? (
        <div className="sm:w-2/5 sm:shrink-0">
          <Lightbox src={tipe.foto} alt={alt} className="rounded-xl">
            <Photo
              src={tipe.foto}
              alt={alt}
              width={640}
              className="aspect-[4/3] w-full rounded-xl"
            />
          </Lightbox>
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className="text-[1.5625rem] leading-tight">{tipe.nama}</h3>
          {tipe.hargaMin > 0 ? (
            <p className="num font-display text-[1.375rem] leading-tight font-bold tracking-tight">
              {price(tipe.hargaMin)}
              {tipe.hargaMin === tipe.hargaMax ? '' : '+'}
              <span className="block font-sans text-sm font-normal tracking-normal text-muted-foreground">
                {text.perMonth}
              </span>
            </p>
          ) : null}
        </div>
        <p className="num mt-1 text-sm text-muted-foreground">
          {facts.join(', ')}
        </p>

        {shown.length > 0 ? (
          <p className="mt-3 text-pretty">
            {shown.join(', ')}
            {hidden > 0 ? (
              <span className="num text-muted-foreground">
                , {lt.moreFacilities(hidden)}
              </span>
            ) : null}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2.5 *:grow sm:*:grow-0">
          <WhatsAppButton href={href} />
          <Button
            variant="secondary"
            className="h-12 px-5"
            onClick={onShowDetail}
          >
            {lt.seeDetails}
          </Button>
        </div>
      </div>
    </div>
  )
}

function formatRange(min: number, max: number): string {
  return min === max ? String(min) : `${min}-${max}`
}
