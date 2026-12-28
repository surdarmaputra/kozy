import { Link, useLocation } from '@tanstack/react-router'
import { Logo } from '#/components/logo'
import { NavigationProgress } from '#/components/navigation-progress'
import { useSite } from '#/components/site-provider'
import { sharedText } from '#/lib/i18n/shared'
import { cn } from '#/lib/utils'
import type { Locale } from '#/lib/i18n/locale'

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
  const { locale, localeParam, hasRooms, lokasiCount } = useSite()
  const pathname = useLocation({ select: (location) => location.pathname })
  const text = sharedText[locale]

  const main: Locale =
    localeParam === undefined ? locale : locale === 'id' ? 'en' : 'id'
  const basePath =
    localeParam === undefined
      ? pathname
      : pathname === `/${locale}`
        ? '/'
        : pathname.startsWith(`/${locale}/`)
          ? pathname.slice(locale.length + 1)
          : pathname
  const hrefFor = (target: Locale) => {
    if (target === main) return basePath
    return basePath === '/' ? `/${target}` : `/${target}${basePath}`
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40',
        tone === 'lamp' ? 'bg-lamp' : 'bg-background',
      )}
    >
      <NavigationProgress />
      <div className="mx-auto flex h-17 w-full max-w-page items-center justify-between gap-2 px-5 sm:h-20 sm:gap-4 sm:px-10">
        <Link
          to="/{-$locale}"
          params={{ locale: localeParam }}
          className="flex min-w-0 items-center gap-2.5 font-display text-[1.375rem] font-bold tracking-tight"
        >
          <Logo label={brand} />
          <span className="truncate">{brand}</span>
        </Link>

        <div className="-mr-2 flex shrink-0 items-center gap-1 sm:-mr-3 sm:gap-2">
          {hasRooms || lokasiCount > 1 ? (
            <nav aria-label={text.mainNav} className="flex items-center">
              {hasRooms ? (
                <Link
                  to="/{-$locale}"
                  params={{ locale: localeParam }}
                  hash="kamar"
                  className={cn(navLink, 'max-sm:hidden')}
                >
                  {text.roomsNav}
                </Link>
              ) : null}
              {lokasiCount > 1 ? (
                <Link
                  to="/{-$locale}"
                  params={{ locale: localeParam }}
                  hash="locations"
                  className={navLink}
                >
                  {text.locationsNav}
                </Link>
              ) : null}
            </nav>
          ) : null}

          <span className="flex items-center">
            {(['id', 'en'] as const).map((target, index) => (
              <span key={target} className="flex items-center">
                {index > 0 ? (
                  <span aria-hidden className="text-muted-foreground">
                    |
                  </span>
                ) : null}
                <a
                  href={hrefFor(target)}
                  lang={target}
                  hrefLang={target}
                  aria-label={sharedText[target].languageName}
                  aria-current={target === locale ? 'true' : undefined}
                  className={cn(
                    'inline-flex h-11 items-center rounded-sm px-1.5 text-sm font-semibold underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    target === locale
                      ? 'underline decoration-2'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {target.toUpperCase()}
                </a>
              </span>
            ))}
          </span>
        </div>
      </div>
    </header>
  )
}
