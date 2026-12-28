'use client'

import { useState } from 'react'
import { DoorClosed, MessageCircle, StickyNote } from 'lucide-react'
import { Lightbox } from '#/components/lightbox'
import { Photo } from '#/components/photo'
import { RoomDetailDialog } from '#/components/room-detail-dialog'
import { RoomMap } from '#/components/room-map'
import { TypeDetailDialog } from '#/components/type-detail-dialog'
import { Button } from '#/components/ui/button'
import { formatRupiah } from '#/lib/format'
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
 * left that stays in view while the floors scroll past.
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
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [detailRoom, setDetailRoom] = useState<Kamar | null>(null)
  const [detailType, setDetailType] = useState<RoomType | null>(null)

  if (types.length === 0) {
    return (
      <div className="rounded-xl bg-secondary px-6 py-15 text-center">
        <DoorClosed
          className="mx-auto size-8 text-muted-foreground"
          aria-hidden
        />
        <p className="mt-4 font-display text-[1.5625rem] leading-tight font-bold tracking-tight">
          Belum ada kamar yang terdaftar
        </p>
        <p className="mx-auto mt-2 max-w-[45ch] text-muted-foreground">
          Data kamar untuk lokasi ini belum diisi. Kirim pesan WhatsApp untuk
          menanyakan ketersediaan terbaru.
        </p>
      </div>
    )
  }

  const active = types.find((tipe) => tipe.slug === activeSlug) ?? null
  const totalKosong = types.reduce((sum, tipe) => sum + tipe.kosong, 0)

  return (
    <div>
      <h2 className="text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]">
        Pilih kamar
      </h2>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        Ketuk tipe untuk menyorotnya di denah. Ketuk kamar untuk lihat harga,
        catatan, dan tombol WhatsApp.
      </p>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 md:mt-10 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-16">
        <div
          role="group"
          aria-label="Pilih tipe kamar"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:-mx-10 sm:px-10 lg:sticky lg:top-26 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:p-0"
        >
          <TypeOption
            label="Semua tipe"
            caption={`${totalKosong}/${rooms.length} tersedia`}
            active={active === null}
            hasNote={false}
            onClick={() => setActiveSlug(null)}
          />
          {types.map((tipe) => (
            <TypeOption
              key={tipe.slug}
              label={tipe.nama}
              caption={`${tipe.kosong}/${tipe.rooms.length} tersedia`}
              active={tipe.slug === activeSlug}
              hasNote={tipe.rooms.some((room) => room.catatan !== '')}
              onClick={() => setActiveSlug(tipe.slug)}
            />
          ))}
        </div>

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
          <span title="Ada kamar dengan catatan" aria-hidden>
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
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-[40ch] text-muted-foreground">
        Belum yakin kamar yang mana? Tanya dulu kamar yang tersedia di{' '}
        {lokasi.nama}.
      </p>
      <WhatsAppButton href={waLinkForLokasi(lokasi, fallbackNumber)} />
    </div>
  )
}

function WhatsAppButton({ href }: { href: string }) {
  return (
    <Button asChild className="h-12 has-[>svg]:px-5">
      <a href={href} target="_blank" rel="noreferrer">
        <MessageCircle aria-hidden />
        Chat via WhatsApp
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
  const shown = tipe.fasilitas.slice(0, FACILITY_LIMIT)
  const hidden = tipe.fasilitas.length - shown.length
  const alt = `Kamar ${tipe.nama} di ${lokasi.nama}`

  return (
    <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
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

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className="text-[1.5625rem] leading-tight">{tipe.nama}</h3>
          {tipe.hargaMin > 0 ? (
            <p className="num font-display text-[1.375rem] leading-tight font-bold tracking-tight">
              {formatRupiah(tipe.hargaMin)}
              {tipe.hargaMin === tipe.hargaMax ? '' : '+'}
              <span className="block font-sans text-sm font-normal tracking-normal text-muted-foreground">
                per bulan
              </span>
            </p>
          ) : null}
        </div>
        <p className="num mt-1 text-sm text-muted-foreground">
          {formatRange(tipe.luasMin, tipe.luasMax)} m², {tipe.kosong}/
          {tipe.rooms.length} tersedia
        </p>

        {shown.length > 0 ? (
          <p className="mt-3 text-pretty">
            {shown.join(', ')}
            {hidden > 0 ? (
              <span className="num text-muted-foreground">
                , +{hidden} lainnya
              </span>
            ) : null}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2.5 *:grow sm:*:grow-0">
          <WhatsAppButton href={waLinkForType(lokasi, tipe, fallbackNumber)} />
          <Button
            variant="secondary"
            className="h-12 px-5"
            onClick={onShowDetail}
          >
            Lihat detail
          </Button>
        </div>
      </div>
    </div>
  )
}

function formatRange(min: number, max: number): string {
  if (min === 0 && max === 0) return '-'
  return min === max ? String(min) : `${min}-${max}`
}
