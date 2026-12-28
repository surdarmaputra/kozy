import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { RoomDetailDialog } from '#/components/room-detail-dialog'
import { statusLabel } from '#/components/status-badge'
import { Button } from '#/components/ui/button'
import { formatRupiah } from '#/lib/format'
import { activeLokasi, groupByFloor, roomsFor } from '#/lib/select'
import { cn } from '#/lib/utils'
import type { LokasiSummary } from '#/lib/select'
import type { Catalog, Kamar, RoomStatus } from '#/lib/schema'

const WINDOWS_PER_ROW = 6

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

  const copy = bandCopy(houses.flatMap(({ rooms }) => rooms))

  return (
    <div className="bg-night text-night-foreground">
      <div className="mx-auto w-full max-w-page px-5 pt-15 sm:px-10 lg:pt-24">
        <h2 className="text-[2.1875rem] leading-[1.05] lg:text-5xl lg:leading-[1.05]">
          {copy.heading}
        </h2>
        <p className="mt-4 max-w-xl text-night-muted">{copy.text}</p>

        <ul className="mt-6 flex flex-wrap gap-x-6.5 gap-y-2 text-[0.9375rem]">
          {legendOrder.map((status) => (
            <li key={status} className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn('h-5 w-4.5 rounded-[5px]', windowFill[status])}
              />
              {statusLabel[status]}
            </li>
          ))}
        </ul>

        <div
          className={cn(
            'mx-auto mt-9 grid items-end gap-x-14 gap-y-11 lg:mt-13 lg:gap-y-16',
            houses.length === 1
              ? 'max-w-3xl'
              : 'max-w-2xl lg:max-w-none lg:grid-cols-2',
          )}
        >
          {houses.map(({ lokasi, rooms }) => (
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

function bandCopy(rooms: Array<Kamar>): { heading: string; text: string } {
  if (rooms.some((room) => room.status === 'kosong'))
    return {
      heading: 'Lampu menyala, kamarnya tersedia',
      text: 'Ketuk jendela yang menyala untuk lihat harga dan detail kamarnya.',
    }
  return {
    heading: rooms.some((room) => room.status === 'dibooking')
      ? 'Semua kamar belum tersedia'
      : 'Semua kamar sedang terisi',
    text: 'Tanya lewat WhatsApp kapan ada kamar yang kosong.',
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
  // Floor 1 stands on the ground, so the top floor comes first.
  const floors = groupByFloor(rooms).reverse()

  return (
    <article className="min-w-0">
      {floors.length > 0 ? (
        <>
          <div
            aria-hidden
            className="h-14.5 bg-roof [clip-path:polygon(9%_0,91%_0,100%_100%,0_100%)]"
          />
          <div className="mx-2 space-y-3 bg-wall px-3.5 pt-5 pb-3 sm:mx-5 sm:space-y-4.5 sm:px-6.5 sm:pt-6.5 sm:pb-4.5">
            {floors.map((floor) => (
              <ul
                key={floor.lantai}
                aria-label={`Lantai ${floor.lantai}`}
                className="grid gap-2 sm:gap-3"
                style={{
                  gridTemplateColumns: `repeat(${Math.min(floor.rooms.length, WINDOWS_PER_ROW)}, minmax(0, 1fr))`,
                }}
              >
                {floor.rooms.map((room) => (
                  <li key={room.kode}>
                    <RoomWindow room={room} onSelectRoom={onSelectRoom} />
                  </li>
                ))}
              </ul>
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
                {lokasi.kamarKosong} dari {lokasi.kamarTotal} tersedia
                {lokasi.hargaMulai > 0 ? (
                  <>
                    , mulai{' '}
                    <span className="whitespace-nowrap">
                      {formatRupiah(lokasi.hargaMulai)}
                    </span>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>
        <Button asChild className="h-13 px-5 text-base">
          <Link
            to="/locations/$slug"
            params={{ slug: lokasi.slug }}
            aria-label={`Lihat kamar di ${lokasi.nama}`}
          >
            Lihat kamar
          </Link>
        </Button>
      </div>
    </article>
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
  if (room.status !== 'kosong')
    return (
      <span className={cn(windowShell, windowFill[room.status])}>
        {room.kode}
        <span className="sr-only">, {statusLabel[room.status]}</span>
      </span>
    )

  return (
    <button
      type="button"
      onClick={(event) => onSelectRoom(room, event.currentTarget)}
      aria-label={`Lihat detail kamar ${room.kode} · ${room.tipe}${room.harga_bulanan > 0 ? ` · ${formatRupiah(room.harga_bulanan)}` : ''} · ${statusLabel[room.status]}`}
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
