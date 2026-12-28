import { Skeleton } from '#/components/ui/skeleton'

/** Blocks on the lamp field need a tint of the text colour, the default
 *  hairline grey reads as dirt there. */
const onLamp = 'bg-foreground/10'

/** Shown when a route loader is still resolving after the pending threshold.
 *  Mirrors the header, the lamp hero (text and photo) and the first room
 *  listings so the page does not jump when it arrives. */
export function RoutePending() {
  return (
    <div className="flex min-h-[100dvh] flex-col" aria-hidden>
      <div className="sticky top-0 z-40 bg-lamp">
        <div className="mx-auto flex h-17 w-full max-w-page items-center justify-between gap-4 px-5 sm:h-20 sm:px-10">
          <div className="flex items-center gap-2.5">
            <Skeleton className={`size-9.5 rounded-sm ${onLamp}`} />
            <Skeleton className={`h-6 w-24 ${onLamp}`} />
          </div>
          <Skeleton className={`h-5 w-16 ${onLamp}`} />
        </div>
      </div>

      <main id="konten" className="flex-1">
        <div className="bg-lamp">
          <div className="mx-auto grid w-full max-w-page gap-7 px-5 pt-3 pb-10 sm:px-10 lg:grid-cols-2 lg:items-center lg:gap-19 lg:pt-7 lg:pb-18">
            <div>
              <div className="space-y-2 md:space-y-4">
                <Skeleton className={`h-9 w-3/5 md:h-15 ${onLamp}`} />
                <Skeleton className={`h-9 w-4/5 md:h-15 ${onLamp}`} />
                <Skeleton className={`h-9 w-5/6 md:h-15 ${onLamp}`} />
              </div>
              <div className="mt-6 space-y-2.5">
                <Skeleton className={`h-4 w-full max-w-md ${onLamp}`} />
                <Skeleton className={`h-4 w-11/12 max-w-md ${onLamp}`} />
                <Skeleton className={`h-4 w-2/3 max-w-xs ${onLamp}`} />
              </div>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <Skeleton
                  className={`h-15 w-full rounded-lg sm:w-60 ${onLamp}`}
                />
                <Skeleton className={`h-13 w-48 ${onLamp}`} />
              </div>
            </div>
            <Skeleton
              className={`aspect-[35/33] w-full rounded-2xl lg:aspect-auto lg:h-150 ${onLamp}`}
            />
          </div>
        </div>

        <div className="mx-auto w-full max-w-page px-5 py-15 sm:px-10 md:py-24">
          <Skeleton className="h-9 w-56 md:h-12 md:w-80" />
          <Skeleton className="mt-4 h-5 w-full max-w-sm" />
          <div className="mt-10 grid gap-7 md:grid-cols-2">
            {[0, 1].map((item) => (
              <div key={item}>
                <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                <Skeleton className="mt-4 h-6 w-2/5" />
                <Skeleton className="mt-3 h-4 w-3/5" />
                <Skeleton className="mt-4 h-12 w-44 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
