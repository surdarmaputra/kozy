import { Link } from '@tanstack/react-router'
import { SiteHeader } from '#/components/site-header'
import { Button } from '#/components/ui/button'

/** Any address the router does not know. No loader runs for it, so the brand is
 *  the default one and there is no footer. */
export function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <SiteHeader brand="Kozy" tone="lamp" />
      <main id="konten" className="flex flex-1 items-center bg-lamp">
        <div className="mx-auto w-full max-w-page px-5 pt-10 pb-24 sm:px-10">
          <h1 className="max-w-xl text-[2.8125rem] leading-none md:text-[4.75rem] md:leading-[0.98]">
            Halaman tidak ditemukan
          </h1>
          <p className="mt-6 max-w-md text-lamp-muted">
            Alamatnya mungkin salah ketik atau sudah tidak dipakai.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-8 h-15 w-full text-base sm:w-auto"
          >
            <Link to="/">Lihat kamar</Link>
          </Button>
        </div>
      </main>
    </div>
  )
}
