import { MessageCircle } from 'lucide-react'
import { Photo } from '#/components/photo'
import { useSite } from '#/components/site-provider'
import { Button } from '#/components/ui/button'
import { homeText } from '#/lib/i18n/home'
import { sharedText } from '#/lib/i18n/shared'
import { cn } from '#/lib/utils'
import { waLinkForType } from '#/lib/wa'
import type { HomeType } from '#/lib/select'

/** Every room has these, so they say nothing about which one to pick. */
const BASIC_FURNITURE =
  /^(kasur|ranjang|tempat tidur|lemari|meja|kursi|bed|mattress|wardrobe|closet|table|chair|desk)\b/i

/** One room type as an open listing: photo first, then the facts, then chat.
 *  `featured` is the larger photo used for the first two on desktop. */
export function RoomTypeCard({
  item,
  fallbackNumber,
  onShowDetail,
  featured,
}: {
  item: HomeType
  fallbackNumber: string
  onShowDetail: () => void
  featured: boolean
}) {
  const { locale, price, currency } = useSite()
  const text = homeText[locale]
  const shared = sharedText[locale]
  const { lokasi, tipe, harga } = item
  const available = tipe.kosong > 0
  const hasPhoto = tipe.foto.trim() !== ''
  const place = text.roomPlace(tipe.nama, lokasi.nama)
  const facts = factsFor(item)
  const tagText = available ? text.roomsAvailable(tipe.kosong) : text.full
  const tagClass = cn(
    'num rounded-sm px-3 py-1 text-[0.9375rem] font-semibold',
    available
      ? 'bg-lit text-foreground'
      : 'bg-status-terisi-surface text-status-terisi',
  )
  const waHref = waLinkForType(
    lokasi,
    { nama: tipe.nama, hargaMin: harga },
    fallbackNumber,
    { locale, currency },
  )

  return (
    <article className="group/room">
      {hasPhoto ? (
        <div className="relative overflow-hidden rounded-xl">
          <Photo
            src={tipe.foto}
            alt={text.roomPhotoAlt(tipe.nama, lokasi.nama)}
            width={featured ? 1100 : 760}
            className={cn(
              'aspect-[16/11] w-full transition-transform duration-500 ease-home motion-safe:group-hover/room:scale-[1.035]',
              featured ? 'xl:aspect-[16/10]' : 'xl:aspect-[10/7]',
            )}
          />
          <p className={cn(tagClass, 'absolute bottom-3.5 left-3.5')}>
            {tagText}
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          'flex items-start justify-between gap-4',
          hasPhoto && 'mt-4',
        )}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h3 className="text-[1.5625rem] leading-tight">{tipe.nama}</h3>
            {hasPhoto ? null : <p className={tagClass}>{tagText}</p>}
          </div>
          <p className="text-sm text-muted-foreground">{lokasi.nama}</p>
        </div>
        {harga > 0 ? (
          <p className="shrink-0 text-right">
            <span className="num block font-display text-[1.375rem] leading-tight font-bold tracking-tight">
              {price(harga)}
            </span>{' '}
            <span className="block text-sm text-muted-foreground">
              {text.perMonth}
            </span>
          </p>
        ) : null}
      </div>

      {facts ? (
        <p className="num mt-2.5 text-[1rem] text-muted-foreground">{facts}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2.5">
        {waHref ? (
          <Button
            asChild
            className="h-13 gap-2.5 text-[1rem] has-[>svg]:px-5 max-sm:grow md:max-lg:has-[>svg]:px-4"
          >
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              aria-label={text.chatAria(place)}
            >
              <MessageCircle className="size-5" aria-hidden />
              {shared.contactCta}
            </a>
          </Button>
        ) : null}
        <Button
          variant="secondary"
          className="h-13 px-5 text-[1rem] max-sm:grow md:max-lg:px-4"
          aria-label={text.detailAria(place)}
          onClick={onShowDetail}
        >
          {text.detailCta}
        </Button>
      </div>
    </article>
  )
}

function factsFor({ tipe }: HomeType): string {
  const { luasMin, luasMax } = tipe
  const size = luasMin === luasMax ? `${luasMin}` : `${luasMin}-${luasMax}`
  const facilities = tipe.fasilitas
    .filter((name) => !BASIC_FURNITURE.test(name))
    .slice(0, 3)
    .map(midSentence)
  return [...(luasMax > 0 ? [`${size} m²`] : []), ...facilities].join(', ')
}

/** "Kipas angin" reads as "kipas angin" inside a list; "AC" and "Wi-Fi" stay. */
function midSentence(name: string): string {
  return name.replace(/^[A-Z][a-z]+(?=\s|$)/, (word) => word.toLowerCase())
}
