'use client'

import {
  ArrowUp,
  DoorClosed,
  Footprints,
  MoveVertical,
  StickyNote,
} from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import { StatusLegend } from '#/components/status-badge'
import { useSite } from '#/components/site-provider'
import { locationText } from '#/lib/i18n/location'
import { sharedText } from '#/lib/i18n/shared'
import { groupByFloor, tipeSlug } from '#/lib/select'
import { cn } from '#/lib/utils'
import type { Arah, Kamar } from '#/lib/schema'
import type { FloorPlan, PlanCell, PlanMarker } from '#/lib/select'

/**
 * Room map. Every room in the building at once, positioned by floor, so a
 * visitor reads availability the way they read a seat map: colour first, then
 * pick. Tapping a room hands it back to the parent, which opens its detail
 * (price, size, note, WhatsApp), never WhatsApp straight away.
 *
 * `highlight` dims every room outside one type and makes those rooms inert:
 * tapping one only explains why it is dimmed. That is how the type selector
 * shows where a type actually sits in the building.
 *
 * `plans` is optional. A floor with a drawing renders as a grid with its
 * corridors, doors, stairs and lift, and a compass when the owner set one. A
 * floor with no drawing, or no `plans` at all, renders as the plain wrap of
 * tiles it always has. Rooms without a floor number are listed last without a
 * floor heading.
 */
export function RoomMap({
  rooms,
  plans,
  highlight,
  highlightLabel,
  onSelectRoom,
}: {
  rooms: Array<Kamar>
  plans?: Array<FloorPlan>
  highlight?: string
  highlightLabel?: string
  onSelectRoom: (room: Kamar) => void
}) {
  const { locale } = useSite()
  const lt = locationText[locale]
  const floors = groupByFloor(rooms)
  if (floors.length === 0) return null

  const hasNotes = rooms.some((room) => room.catatan !== '')

  return (
    <div>
      <StatusLegend hasNotes={hasNotes} />
      <div className="mt-6 space-y-7">
        {floors.map((floor) => {
          const plan = plans?.find((item) => item.lantai === floor.lantai)
          const numbered = floor.lantai !== null && floor.lantai > 0
          return (
            <div key={floor.lantai ?? 'none'} className="border-t pt-5">
              {numbered ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">
                    {lt.floorLabel} <span className="num">{floor.lantai}</span>
                  </p>
                  {plan && plan.arah !== '' ? (
                    <Compass arah={plan.arah} />
                  ) : null}
                </div>
              ) : null}

              {plan ? (
                <PlanGrid
                  plan={plan}
                  highlight={highlight}
                  highlightLabel={highlightLabel}
                  onSelectRoom={onSelectRoom}
                />
              ) : (
                <ul className={cn('flex flex-wrap gap-2', numbered && 'mt-3')}>
                  {floor.rooms.map((room) => (
                    <li key={room.kode}>
                      <RoomOrDimmed
                        room={room}
                        highlight={highlight}
                        highlightLabel={highlightLabel}
                        onSelectRoom={onSelectRoom}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PlanGrid({
  plan,
  highlight,
  highlightLabel,
  onSelectRoom,
}: {
  plan: FloorPlan
  highlight?: string
  highlightLabel?: string
  onSelectRoom: (room: Kamar) => void
}) {
  const { locale } = useSite()
  const lt = locationText[locale]

  return (
    <div className="mt-3">
      <div
        role="group"
        aria-label={lt.floorPlanLabel(plan.lantai)}
        className="-m-1 overflow-x-auto p-1"
      >
        <div className="w-max min-w-full space-y-2">
          {plan.rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2">
              {row.map((cell, cellIndex) => (
                <PlanCellView
                  key={cellIndex}
                  cell={cell}
                  highlight={highlight}
                  highlightLabel={highlightLabel}
                  onSelectRoom={onSelectRoom}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {plan.unmapped.length > 0 ? (
        <div className="mt-3 border-t border-dashed border-border pt-3">
          <p className="text-sm font-semibold text-muted-foreground">
            {lt.notMapped}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {plan.unmapped.map((room) => (
              <li key={room.kode}>
                <RoomOrDimmed
                  room={room}
                  highlight={highlight}
                  highlightLabel={highlightLabel}
                  onSelectRoom={onSelectRoom}
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function PlanCellView({
  cell,
  highlight,
  highlightLabel,
  onSelectRoom,
}: {
  cell: PlanCell
  highlight?: string
  highlightLabel?: string
  onSelectRoom: (room: Kamar) => void
}) {
  if (cell.kind === 'room')
    return (
      <RoomOrDimmed
        room={cell.room}
        highlight={highlight}
        highlightLabel={highlightLabel}
        onSelectRoom={onSelectRoom}
      />
    )
  if (cell.kind === 'marker') return <MarkerCell marker={cell.marker} />
  if (cell.kind === 'spot') return <SpotCell label={cell.label} />
  return <span aria-hidden className="block h-16 w-[4.5rem] shrink-0" />
}

function RoomOrDimmed({
  room,
  highlight,
  highlightLabel,
  onSelectRoom,
}: {
  room: Kamar
  highlight?: string
  highlightLabel?: string
  onSelectRoom: (room: Kamar) => void
}) {
  const { locale } = useSite()
  const lt = locationText[locale]
  if (highlight !== undefined && tipeSlug(room.tipe) !== highlight)
    return (
      <DimmedTile
        room={room}
        typeLabel={highlightLabel ?? lt.selectedTypeFallback}
      />
    )
  return <RoomTile room={room} onOpen={() => onSelectRoom(room)} />
}

const tileStatus: Record<Kamar['status'], string> = {
  kosong: 'border-transparent bg-status-kosong-surface text-status-kosong',
  dibooking:
    'border-status-dibooking bg-status-dibooking-surface text-status-dibooking',
  terisi: 'border-transparent bg-status-terisi-surface text-status-terisi',
}

/** Hover feedback for the tiles that open. Only a lit window lifts. */
const tileHover: Record<Kamar['status'], string> = {
  kosong: 'hover:-translate-y-[3px] active:translate-y-0',
  dibooking: 'hover:bg-lit',
  terisi: 'hover:border-status-terisi',
}

const tileShell =
  'relative flex h-16 w-[4.5rem] shrink-0 flex-col items-center rounded-md border text-center leading-tight'

/** Code and size sit low, like a window sill, which leaves the top corner free
 *  for the note icon. The icon stays inside the tile: the plan scrolls sideways,
 *  so anything hanging over the edge of the first row is cut off. */
function TileFace({ room }: { room: Kamar }) {
  return (
    <>
      <span
        className={cn(
          'num relative text-sm leading-tight font-bold',
          room.catatan !== '' && 'pr-4',
        )}
      >
        {room.kode}
      </span>
      {room.luas_m2 > 0 ? (
        <span className="num relative text-xs leading-tight">
          {room.luas_m2} m²
        </span>
      ) : null}
      {room.catatan !== '' ? (
        <StickyNote
          className="absolute top-1.5 right-1.5 size-3.5"
          aria-hidden
        />
      ) : null}
    </>
  )
}

function RoomTile({ room, onOpen }: { room: Kamar; onOpen: () => void }) {
  const { locale, price } = useSite()
  const lt = locationText[locale]
  const statusText = sharedText[locale].status
  const summary = [
    room.kode,
    room.tipe,
    ...(room.harga_bulanan > 0 ? [price(room.harga_bulanan)] : []),
  ].join(' · ')

  return (
    <button
      type="button"
      onClick={onOpen}
      title={summary}
      aria-label={lt.roomTileLabel(
        summary,
        statusText[room.status],
        room.catatan !== '',
      )}
      className={cn(
        tileShell,
        tileStatus[room.status],
        tileHover[room.status],
        'cursor-pointer justify-end pb-1.5 transition duration-200 ease-home',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      )}
    >
      <TileFace room={room} />
    </button>
  )
}

function DimmedTile({ room, typeLabel }: { room: Kamar; typeLabel: string }) {
  const { locale } = useSite()
  const lt = locationText[locale]
  const message = lt.dimmedRoomLabel(room.kode, typeLabel)

  return (
    <Popover>
      <PopoverTrigger
        title={message}
        aria-label={message}
        className={cn(
          tileShell,
          'cursor-help justify-end border-transparent bg-transparent pb-1.5 text-foreground',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'absolute inset-0 rounded-md border opacity-35',
            tileStatus[room.status],
          )}
        />
        <TileFace room={room} />
      </PopoverTrigger>
      <PopoverContent className="w-auto max-w-[15rem] px-3 py-2 text-sm">
        {message}
      </PopoverContent>
    </Popover>
  )
}

function MarkerCell({ marker }: { marker: PlanMarker }) {
  const { locale } = useSite()
  const label = locationText[locale].markers[marker]

  if (marker === 'lorong')
    return (
      <span
        aria-label={label}
        className="flex h-16 w-[4.5rem] shrink-0 items-center justify-center rounded-md bg-muted/50 text-xs text-muted-foreground"
      >
        {label}
      </span>
    )

  const Icon =
    marker === 'pintu'
      ? DoorClosed
      : marker === 'lift'
        ? MoveVertical
        : Footprints

  return (
    <span
      aria-label={label}
      className={cn(tileShell, 'justify-center gap-0.5 text-muted-foreground')}
    >
      <Icon className="size-4" aria-hidden />
      <span className="text-xs">{label}</span>
    </span>
  )
}

function SpotCell({ label }: { label: string }) {
  return (
    <span
      className={cn(
        tileShell,
        'justify-center border-dashed px-1 text-muted-foreground',
      )}
    >
      <span className="max-w-full text-xs leading-tight break-words">
        {label}
      </span>
    </span>
  )
}

const arahRotation: Record<string, number> = {
  utara: 0,
  timur: 90,
  selatan: 180,
  barat: 270,
}

function Compass({ arah }: { arah: Arah }) {
  const { locale } = useSite()
  const lt = locationText[locale]
  const direction = lt.directions[arah]

  return (
    <span
      title={lt.compassTitle(direction)}
      className="flex items-center gap-1 text-sm text-muted-foreground"
    >
      <ArrowUp
        className="size-4"
        style={{ transform: `rotate(${arahRotation[arah] ?? 0}deg)` }}
        aria-hidden
      />
      <span className="capitalize">{direction}</span>
    </span>
  )
}
