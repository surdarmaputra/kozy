import { Link } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { RoomDetailDialog } from '#/components/room-detail-dialog'
import { useSite } from '#/components/site-provider'
import { Button } from '#/components/ui/button'
import { homeText } from '#/lib/i18n/home'
import { sharedText } from '#/lib/i18n/shared'
import { activeLokasi, groupByFloor, roomsFor } from '#/lib/select'
import { cn } from '#/lib/utils'
import type { HomeText } from '#/lib/i18n/home'
import type { LokasiSummary } from '#/lib/select'
import type { Catalog, Kamar, RoomStatus } from '#/lib/schema'

const MAX_HOUSES = 6

const legendOrder: Array<RoomStatus> = ['kosong', 'dibooking', 'terisi']

const windowFill: Record<RoomStatus, string> = {
  kosong: 'bg-lit text-night',
  dibooking: 'bg-window-dibooking text-night-foreground',
  terisi: 'bg-window-terisi text-night-muted/70',
}

/** One house per location, its windows the real rooms. A lit window is an
 *  available room and opens that room's detail; the others only report their
 *  status. */
export function BuildingWindows({ catalog }: { catalog: Catalog }) {
  const { locale } = useSite()
  const text = homeText[locale]
  const status = sharedText[locale].status
  const [showAll, setShowAll] = useState(false)
  const [selected, setSelected] = useState<{
    room: Kamar
    lokasi: LokasiSummary
  } | null>(null)
  const openedFrom = useRef<HTMLButtonElement | null>(null)

  // The dialog has no trigger of its own to hand focus back to, and it traps
  // focus until it unmounts, so the window is refocused after that commit.
  useEffect(() => {
    if (selected) return
    openedFrom.current?.focus()
    openedFrom.current = null
  }, [selected])

  const houses = activeLokasi(catalog).map((lokasi) => ({
    lokasi,
    rooms: roomsFor(catalog, lokasi.slug),
  }))
  if (houses.length === 0) return null

  const copy = bandCopy(
    houses.flatMap(({ rooms }) => rooms),
    catalog.config.judul_ketersediaan?.trim() ?? '',
    text,
  )
  const visible = showAll ? houses : houses.slice(0, MAX_HOUSES)

  return (
    <div className="bg-night text-night-foreground">
      <div className="mx-auto w-full max-w-page px-5 pt-15 sm:px-10 lg:pt-24">
        {copy ? (
          <>
            <h2 className="text-[2.1875rem] leading-[1.05] lg:text-5xl lg:leading-[1.05]">
              {copy.heading}
            </h2>
            <p className="mt-4 max-w-xl text-night-muted">{copy.text}</p>

            <ul className="mt-6 flex flex-wrap gap-x-6.5 gap-y-2 text-[0.9375rem]">
              {legendOrder.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={cn('h-5 w-4.5 rounded-[5px]', windowFill[item])}
                  />
                  {status[item]}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <h2 className="text-[2.1875rem] leading-[1.05] lg:text-5xl lg:leading-[1.05]">
            {text.locationsHeading}
          </h2>
        )}

        <div
          className={cn(
            'mx-auto mt-9 grid items-end gap-x-14 gap-y-11 lg:mt-13 lg:gap-y-16',
            houses.length === 1
              ? 'max-w-3xl'
              : 'max-w-2xl lg:max-w-none lg:grid-cols-2',
          )}
        >
          {visible.map(({ lokasi, rooms }) => (
            <House
              key={lokasi.slug}
              lokasi={lokasi}
              rooms={rooms}
              onSelectRoom={(room, button) => {
                openedFrom.current = button
                setSelected({ room, lokasi })
              }}
            />
          ))}
        </div>

        {houses.length > MAX_HOUSES && !showAll ? (
          <div className="mt-9 flex justify-center">
            <Button
              type="button"
              variant="secondary"
              className="h-13 px-5 text-base"
              onClick={() => setShowAll(true)}
            >
              {text.showAllLocations(houses.length)}
            </Button>
          </div>
        ) : null}
      </div>

      {selected ? (
        <RoomDetailDialog
          room={selected.room}
          lokasi={selected.lokasi}
          fallbackNumber={catalog.config.wa_default}
          onClose={() => setSelected(null)}
        />
      ) : null}
    </div>
  )
}

function bandCopy(
  rooms: Array<Kamar>,
  override: string,
  text: HomeText,
): { heading: string; text: string } | null {
  if (rooms.length === 0) return null
  const available = rooms.some((room) => room.status === 'kosong')
  const held = rooms.some((room) => room.status === 'dibooking')
  return {
    heading:
      override ||
      (available
        ? text.availableHeading
        : held
          ? text.heldHeading
          : text.fullHeading),
    text: available ? text.availableHint : text.unavailableHint,
  }
}

type SelectRoom = (room: Kamar, button: HTMLButtonElement) => void

function House({
  lokasi,
  rooms,
  onSelectRoom,
}: {
  lokasi: LokasiSummary
  rooms: Array<Kamar>
  onSelectRoom: SelectRoom
}) {
  const { locale, localeParam, price } = useSite()
  const text = homeText[locale]
  // Floor 1 stands on the ground, so the top floor comes first.
  const floors = groupByFloor(rooms).reverse()
  const hasRooms = rooms.length > 0

  return (
    <article className="min-w-0">
      {hasRooms ? (
        <>
          <div
            aria-hidden
            className="h-14.5 bg-roof [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)]"
          />
          <div className="mx-2 space-y-3 bg-wall px-3.5 pt-5 pb-3 sm:mx-5 sm:space-y-4.5 sm:px-6.5 sm:pt-6.5 sm:pb-4.5">
            {floors.map((floor) => (
              <FloorStrip
                key={floor.lantai ?? 'none'}
                lantai={floor.lantai}
                rooms={floor.rooms}
                onSelectRoom={onSelectRoom}
              />
            ))}
          </div>
        </>
      ) : null}

      <div className="mx-2 flex flex-col gap-4 bg-card px-4 py-5 text-card-foreground sm:mx-5 sm:flex-row sm:items-center sm:justify-between sm:px-6.5 sm:pt-6 sm:pb-7">
        <div className="min-w-0">
          <h3 className="text-[1.5625rem] leading-tight">{lokasi.nama}</h3>
          <div className="text-[0.9375rem] leading-relaxed text-muted-foreground">
            {lokasi.alamat ? <p>{lokasi.alamat}</p> : null}
            {lokasi.kamarTotal > 0 ? (
              <p className="num">
                {text.availableOf(lokasi.kamarKosong, lokasi.kamarTotal)}
                {lokasi.hargaMulai > 0 ? (
                  <>
                    , {text.fromLabel}{' '}
                    <span className="whitespace-nowrap">
                      {price(lokasi.hargaMulai)}
                    </span>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>
        <Button asChild className="h-13 px-5 text-base">
          <Link
            to="/{-$locale}/locations/$slug"
            params={{ slug: lokasi.slug, locale: localeParam }}
            aria-label={
              hasRooms
                ? text.viewRoomsAt(lokasi.nama)
                : text.viewLocationAt(lokasi.nama)
            }
          >
            {hasRooms ? text.viewRooms : text.viewLocation}
          </Link>
        </Button>
      </div>
    </article>
  )
}

function FloorStrip({
  lantai,
  rooms,
  onSelectRoom,
}: {
  lantai: number | null
  rooms: Array<Kamar>
  onSelectRoom: SelectRoom
}) {
  const { locale } = useSite()
  const text = homeText[locale]
  const stripRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ left: false, right: false })
  const available = rooms.filter((room) => room.status === 'kosong').length
  const label = text.floorHeading(lantai, available, rooms.length)
  const firstAvailableIndex = rooms.findIndex(
    (room) => room.status === 'kosong',
  )

  const updateEdges = useCallback(() => {
    const el = stripRef.current
    if (!el) return
    const left = el.scrollLeft > 1
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setEdges((current) =>
      current.left === left && current.right === right
        ? current
        : { left, right },
    )
  }, [])

  useEffect(() => {
    const el = stripRef.current
    if (!el) return
    if (firstAvailableIndex >= 0 && el.scrollWidth > el.clientWidth + 1) {
      const item = el.querySelector('ul')?.children[firstAvailableIndex]
      if (item) {
        const delta =
          item.getBoundingClientRect().left - el.getBoundingClientRect().left
        el.scrollLeft += delta
      }
    }
    updateEdges()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(updateEdges)
    observer.observe(el)
    return () => observer.disconnect()
  }, [firstAvailableIndex, updateEdges])

  return (
    <div>
      <p className="num mb-2 text-sm text-night-muted">{label}</p>
      <div className="relative">
        <div
          ref={stripRef}
          role="group"
          tabIndex={0}
          aria-label={label}
          onScroll={updateEdges}
          className="overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night-foreground"
        >
          <ul className="flex w-max min-w-full gap-2 sm:gap-3">
            {rooms.map((room) => (
              <li key={room.kode} className="min-w-[3.25rem] flex-1">
                <RoomWindow room={room} onSelectRoom={onSelectRoom} />
              </li>
            ))}
          </ul>
        </div>
        {edges.left ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-linear-to-r from-wall to-transparent"
          />
        ) : null}
        {edges.right ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-wall to-transparent"
          />
        ) : null}
      </div>
    </div>
  )
}

const windowShell =
  'num flex h-14.5 w-full items-end justify-center rounded-md px-0.5 pb-1.5 text-center text-sm leading-tight font-semibold wrap-break-word sm:h-19.5 sm:pb-2 sm:text-base sm:leading-tight'

function RoomWindow({
  room,
  onSelectRoom,
}: {
  room: Kamar
  onSelectRoom: SelectRoom
}) {
  const { locale, price } = useSite()
  const text = homeText[locale]
  const status = sharedText[locale].status

  if (room.status !== 'kosong')
    return (
      <span className={cn(windowShell, windowFill[room.status])}>
        {room.kode}
        <span className="sr-only">, {status[room.status]}</span>
      </span>
    )

  const priceText = room.harga_bulanan > 0 ? price(room.harga_bulanan) : ''

  return (
    <button
      type="button"
      onClick={(event) => onSelectRoom(room, event.currentTarget)}
      aria-label={text.roomWindowAria(
        room.kode,
        room.tipe,
        priceText,
        status[room.status],
      )}
      className={cn(
        windowShell,
        windowFill[room.status],
        'lamp-on cursor-pointer transition-transform duration-300 ease-home motion-safe:hover:-translate-y-[3px] motion-safe:active:translate-y-0',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-night-foreground',
      )}
    >
      {room.kode}
    </button>
  )
}
