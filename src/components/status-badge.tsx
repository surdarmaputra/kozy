import { Check, Clock, StickyNote, X } from 'lucide-react'
import { useSite } from '#/components/site-provider'
import { sharedText } from '#/lib/i18n/shared'
import { cn } from '#/lib/utils'
import type { LucideIcon } from 'lucide-react'
import type { RoomStatus } from '#/lib/schema'

/** The Sheet keeps its own vocabulary (kosong / dibooking / terisi) because the
 *  owner types those values. The site shows a friendly reading of them, and this
 *  map is the one place that reading is defined. Kept as the Indonesian alias
 *  until task 3.1 removes the remaining callers. */
export const statusLabel: Record<RoomStatus, string> = sharedText.id.status

/** The cue that still works when the colours do not. */
const statusIcon: Record<RoomStatus, LucideIcon> = {
  kosong: Check,
  dibooking: Clock,
  terisi: X,
}

/** Solid lamp, outlined, flat: the fills differ in kind, not only in hue. */
const statusStyle: Record<RoomStatus, string> = {
  kosong: 'border-transparent bg-status-kosong-surface text-status-kosong',
  dibooking:
    'border-status-dibooking bg-status-dibooking-surface text-status-dibooking',
  terisi: 'border-transparent bg-status-terisi-surface text-status-terisi',
}

export function StatusBadge({
  status,
  className,
}: {
  status: RoomStatus
  className?: string
}) {
  const { locale } = useSite()
  const Icon = statusIcon[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-semibold',
        statusStyle[status],
        className,
      )}
    >
      <Icon className="size-3" strokeWidth={2.5} aria-hidden />
      {sharedText[locale].status[status]}
    </span>
  )
}

/** Reading key for the room map. Three states is few enough that a legend beats
 *  a tooltip nobody taps on a phone. `hasNotes` adds the key for the icon that
 *  marks rooms the owner left a note on in the Sheet. */
export function StatusLegend({ hasNotes = false }: { hasNotes?: boolean }) {
  const { locale } = useSite()
  const text = sharedText[locale]

  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      {(['kosong', 'dibooking', 'terisi'] as Array<RoomStatus>).map(
        (status) => {
          const Icon = statusIcon[status]
          return (
            <li key={status} className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  'grid size-5 place-items-center rounded-xs border',
                  statusStyle[status],
                )}
              >
                <Icon className="size-3" strokeWidth={2.5} />
              </span>
              {text.status[status]}
            </li>
          )
        },
      )}
      {hasNotes ? (
        <li className="flex items-center gap-2">
          <StickyNote className="size-4 text-foreground" aria-hidden />
          {text.hasNote}
        </li>
      ) : null}
    </ul>
  )
}
