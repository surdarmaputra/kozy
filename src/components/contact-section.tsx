import { useId } from 'react'
import { MessageCircle } from 'lucide-react'
import { Button } from '#/components/ui/button'

/** Fallback for anyone who wants to ask something the page does not answer,
 *  placed after the rooms so it never competes with the per-room actions. */
export function ContactSection({
  waNumber,
  context,
}: {
  waNumber: string
  context?: string
}) {
  const headingId = useId()
  if (!waNumber) return null

  const message = context
    ? `Halo, saya mau tanya soal ${context}.`
    : 'Halo, saya mau tanya soal kamar yang tersedia.'

  return (
    <section aria-labelledby={headingId} className="bg-lamp">
      <div className="mx-auto flex w-full max-w-page flex-col gap-7 px-5 py-15 sm:px-10 md:flex-row md:items-center md:justify-between md:py-18">
        <div className="max-w-2xl">
          <h2
            id={headingId}
            className="text-[2.1875rem] leading-[1.05] md:text-5xl md:leading-[1.05]"
          >
            Ada yang mau ditanyakan?
          </h2>
          <p className="mt-4 max-w-[65ch] text-lamp-muted">
            Harga, minimum sewa, aturan tamu, atau apa pun yang belum ada di
            halaman ini. Kirim pesan, kami balas pada jam kerja.
          </p>
        </div>
        <Button
          asChild
          size="lg"
          className="h-15 shrink-0 gap-2.5 text-base has-[>svg]:px-6.5"
        >
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle className="size-5" aria-hidden />
            Chat via WhatsApp
          </a>
        </Button>
      </div>
    </section>
  )
}
