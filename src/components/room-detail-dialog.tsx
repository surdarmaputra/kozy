'use client'

import { Check, MessageCircle, StickyNote } from 'lucide-react'
import { Photo } from '#/components/photo'
import { useSite } from '#/components/site-provider'
import { StatusBadge } from '#/components/status-badge'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { locationText } from '#/lib/i18n/location'
import { sharedText } from '#/lib/i18n/shared'
import { waLinkForRoom } from '#/lib/wa'
import type { Kamar, Lokasi } from '#/lib/schema'

/**
 * The room map used to jump straight to WhatsApp on tap. That skips the one
 * thing a visitor wants first: the room's price, size, and any note the owner
 * left on it in the Sheet. This dialog is that stop. The WhatsApp link still
 * carries the room's full context, it is just one deliberate tap further in.
 */
export function RoomDetailDialog({
  room,
  lokasi,
  fallbackNumber,
  onClose,
}: {
  room: Kamar | null
  lokasi: Lokasi
  fallbackNumber: string
  onClose: () => void
}) {
  return (
    <Dialog
      open={room !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-w-md gap-0 p-0">
        {room ? (
          <RoomDetailContent
            room={room}
            lokasi={lokasi}
            fallbackNumber={fallbackNumber}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export function RoomDetailContent({
  room,
  lokasi,
  fallbackNumber,
}: {
  room: Kamar
  lokasi: Lokasi
  fallbackNumber: string
}) {
  const { locale, currency, price } = useSite()
  const lt = locationText[locale]
  const text = sharedText[locale]
  const photo = room.foto_urls[0] ?? ''
  const priceValue = room.harga_bulanan > 0 ? room.harga_bulanan : null
  const size = room.luas_m2 > 0 ? room.luas_m2 : null
  const floor = room.lantai !== null && room.lantai > 0 ? room.lantai : null
  const hasFacts = priceValue !== null || size !== null || floor !== null
  const href = waLinkForRoom(lokasi, room, fallbackNumber, {
    locale,
    currency,
  })

  return (
    <div className="flex flex-col">
      {photo.trim() !== '' ? (
        <Photo
          src={photo}
          alt={lt.roomPhotoAlt(room.kode, lokasi.nama)}
          width={720}
          className="aspect-[16/10] w-full"
        />
      ) : null}

      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <DialogHeader className="gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="num text-[1.5625rem]">
              {lt.roomTitle(room.kode)}
            </DialogTitle>
            <StatusBadge status={room.status} />
          </div>
          <DialogDescription>
            {lt.roomDescription(room.tipe, lokasi.nama)}
          </DialogDescription>
        </DialogHeader>

        {hasFacts ? (
          <dl className="flex flex-wrap items-end gap-x-8 gap-y-3">
            {priceValue !== null ? (
              <Fact label={lt.pricePerMonth} value={price(priceValue)} />
            ) : null}
            {size !== null ? (
              <Fact label={lt.sizeLabel} value={`${size} m²`} />
            ) : null}
            {floor !== null ? (
              <Fact label={lt.floorLabel} value={String(floor)} />
            ) : null}
          </dl>
        ) : null}

        {room.fasilitas.length > 0 ? (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {room.fasilitas.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <Check
                  className="size-4 shrink-0 text-primary-hover"
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        {room.catatan !== '' ? (
          <div className="flex gap-3 rounded-lg bg-secondary p-4">
            <StickyNote className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">{lt.noteLabel}</p>
              <p className="text-muted-foreground">{room.catatan}</p>
            </div>
          </div>
        ) : null}

        <div className="mt-1 flex flex-col gap-2">
          {room.status === 'terisi' ? (
            <Button
              disabled
              className="h-12 w-full"
              aria-label={lt.roomOccupiedLabel}
            >
              {lt.roomOccupied}
            </Button>
          ) : href ? (
            <Button asChild className="h-12 w-full">
              <a href={href} target="_blank" rel="noreferrer">
                <MessageCircle aria-hidden />
                {text.contactCta}
              </a>
            </Button>
          ) : null}
          <DialogClose asChild>
            <Button variant="secondary" className="h-12 w-full">
              {lt.close}
            </Button>
          </DialogClose>
        </div>
      </div>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="num font-display text-[1.375rem] leading-tight font-bold tracking-tight">
        {value}
      </dd>
    </div>
  )
}
