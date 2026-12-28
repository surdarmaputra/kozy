import { EMPTY_CATALOG, SiteProvider } from '#/components/site-provider'
import { SiteHeader } from '#/components/site-header'
import { sharedText } from '#/lib/i18n/shared'
import type { Locale } from '#/lib/i18n/locale'

/** Shown when the Sheet cannot be read and nothing has ever been saved to fall
 *  back on. Better an honest "come back shortly" than stale room data. No footer
 *  here: it needs the config and location list this render does not have. */
export function CatalogUnavailable({ locale = 'id' }: { locale?: Locale }) {
  const text = sharedText[locale]

  return (
    <SiteProvider catalog={EMPTY_CATALOG} locale={locale}>
      <div className="flex min-h-[100dvh] flex-col">
        <SiteHeader brand="Kozy" tone="lamp" />
        <main id="konten" className="flex flex-1 items-center bg-lamp">
          <div className="mx-auto w-full max-w-page px-5 pt-10 pb-24 sm:px-10">
            <h1 className="max-w-2xl text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]">
              {text.unavailableHeading}
            </h1>
            <p className="mt-6 max-w-md text-lamp-muted">
              {text.unavailableBody}
            </p>
          </div>
        </main>
      </div>
    </SiteProvider>
  )
}
