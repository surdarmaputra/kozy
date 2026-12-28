import { cn } from '#/lib/utils'

/** The Kozy mark: a lamp letter on a rounded night square. Same shape
 *  as the favicon so the browser tab and the header read as one brand. Colour
 *  comes from the design tokens, never a literal here. */
export function Logo({
  className,
  label = 'K',
}: {
  className?: string
  label?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-9.5 shrink-0 place-items-center rounded-sm bg-night font-display text-xl font-bold text-lamp',
        className,
      )}
    >
      {label.slice(0, 1).toUpperCase()}
    </span>
  )
}
