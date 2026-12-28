import { Link } from '@tanstack/react-router'
import { Logo } from '#/components/logo'
import { useSite } from '#/components/site-provider'
import { sharedText } from '#/lib/i18n/shared'
import { cn } from '#/lib/utils'
import type { LokasiSummary } from '#/lib/select'
import type { SiteConfig } from '#/lib/schema'

export function SiteFooter({
  config,
  lokasi,
}: {
  config: SiteConfig
  lokasi: Array<LokasiSummary>
}) {
  const { locale, localeParam } = useSite()
  const text = sharedText[locale]
  const address = config.alamat_kantor.trim()
  const waNumber = config.wa_default.trim()

  return (
    <footer className="border-t border-border bg-background">
      <div
        className={cn(
          'mx-auto grid w-full max-w-page gap-10 px-5 py-14 sm:px-10',
          lokasi.length > 0 && 'md:grid-cols-[1.4fr_1fr]',
        )}
      >
        <div>
          <p className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
            <Logo label={config.brand} className="size-8 text-lg" />
            {config.brand}
          </p>
          {address ? (
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {address}
            </p>
          ) : null}
          {waNumber ? (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noreferrer"
              className="num mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              +{waNumber}
            </a>
          ) : null}
        </div>

        {lokasi.length > 0 ? (
          <nav aria-label={text.locationsNav}>
            <p className="text-sm font-semibold">{text.locationsNav}</p>
            <ul className="mt-3 space-y-2">
              {lokasi.map((item) => (
                <li key={item.slug}>
                  <Link
                    to="/{-$locale}/locations/$slug"
                    params={{ slug: item.slug, locale: localeParam }}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.nama}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      <div>
        <p className="mx-auto w-full max-w-page px-5 pb-8 text-sm text-muted-foreground sm:px-10">
          © {new Date().getFullYear()} {config.brand}. {text.footerDisclaimer}
        </p>
      </div>
    </footer>
  )
}
