import { Skeleton } from '#/components/ui/skeleton'

/** Shown when a route loader is still resolving after the pending threshold.
 *  Mirrors the shared page shell so the header and content do not jump. */
export function RoutePending() {
  return (
    <div className="flex min-h-[100dvh] flex-col" aria-hidden>
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-16 rounded-lg" />
        </div>
      </div>

      <main id="konten" className="flex-1">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-10 pb-14 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pt-24">
          <div>
            <Skeleton className="h-12 w-4/5 rounded-lg sm:h-14" />
            <Skeleton className="mt-5 h-5 w-full max-w-md rounded-md" />
            <Skeleton className="mt-2.5 h-5 w-3/4 max-w-sm rounded-md" />
            <Skeleton className="mt-8 h-12 w-40 rounded-lg" />
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-xl lg:aspect-[5/4]" />
        </div>

        <div className="bg-card">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-3 divide-x divide-border/60 px-4 sm:px-6">
            {[0, 1, 2].map((item) => (
              <div key={item} className="px-2 py-6 text-center sm:py-8">
                <Skeleton className="mx-auto h-4 w-16 rounded-md" />
                <Skeleton className="mx-auto mt-2.5 h-6 w-24 rounded-md sm:h-8" />
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <Skeleton className="h-8 w-48 rounded-lg sm:h-10" />
          <Skeleton className="mt-3 h-5 w-full max-w-lg rounded-md" />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {[0, 1].map((item) => (
              <Skeleton key={item} className="h-72 rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
