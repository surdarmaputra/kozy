import { Link } from '@tanstack/react-router'
import { Logo } from '#/components/logo'
import { NavigationProgress } from '#/components/navigation-progress'
import { cn } from '#/lib/utils'

const navLink =
  'inline-flex h-11 items-center px-2 text-base font-medium decoration-2 underline-offset-8 hover:underline sm:px-3'

/** Deliberately no chat button. Every WhatsApp action on this site is attached
 *  to a specific room or type, plus one general fallback above the footer.
 *  `tone="lamp"` lets the header run into a lamp-coloured hero. */
export function SiteHeader({
  brand,
  tone = 'page',
}: {
  brand: string
  tone?: 'lamp' | 'page'
}) {
  return (
    <header
      className={cn(
        'sticky top-0 z-40',
        tone === 'lamp' ? 'bg-lamp' : 'bg-background',
      )}
    >
      <NavigationProgress />
      <div className="mx-auto flex h-17 w-full max-w-page items-center justify-between gap-4 px-5 sm:h-20 sm:px-10">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 font-display text-[1.375rem] font-bold tracking-tight"
        >
          <Logo label={brand} />
          <span className="truncate">{brand}</span>
        </Link>

        <nav aria-label="Utama" className="-mr-2 flex shrink-0 sm:-mr-3">
          <Link to="/" hash="kamar" className={cn(navLink, 'max-sm:hidden')}>
            Kamar
          </Link>
          <Link to="/" hash="locations" className={navLink}>
            Lokasi
          </Link>
        </nav>
      </div>
    </header>
  )
}
