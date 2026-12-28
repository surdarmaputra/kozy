import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { AlertTriangle, CheckCircle2, Copy } from 'lucide-react'
import { z } from 'zod'
import { Button } from '#/components/ui/button'
import { purgeSheetCache } from '#/lib/catalog'
import { formatProblem } from '#/lib/check-sheet'
import { purgeCopyText, purgeText } from '#/lib/i18n/purge'
import type { PurgeResult } from '#/lib/catalog'
import type { Locale } from '#/lib/i18n/locale'

/** Bookmarked by the owner and opened from a phone right after they edit the
 *  Sheet, so the page answers in words, not JSON. */
export const Route = createFileRoute('/purge')({
  validateSearch: z.object({ secret: z.string().default('') }),
  loader: ({ location }) =>
    purgeSheetCache({
      data: {
        secret: new URLSearchParams(location.searchStr).get('secret') ?? '',
      },
    }),
  headers: () => ({
    'Cache-Control': 'no-store',
    'Vercel-CDN-Cache-Control': 'no-store',
    'Netlify-CDN-Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
  }),
  head: ({ loaderData }) => {
    const locale: Locale = loaderData?.diagnostics?.bahasa ?? 'id'
    return {
      meta: [
        { title: purgeText[locale].title },
        { name: 'robots', content: 'noindex' },
      ],
    }
  },
  component: Purge,
})

function Purge() {
  const result = Route.useLoaderData()
  return <PurgePage result={result} />
}

export function PurgePage({ result }: { result: PurgeResult }) {
  const diagnostics = result.diagnostics
  const locale: Locale = diagnostics?.bahasa ?? 'id'
  const text = purgeText[locale]
  const statusText = text.status[result.status]
  const Icon = result.status === 'updated' ? CheckCircle2 : AlertTriangle
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    if (!diagnostics) return
    const copy = purgeCopyText(diagnostics, locale)
    navigator.clipboard
      .writeText(copy)
      .then(() => setCopied(true))
      .catch(() => setCopied(false))
  }

  return (
    <main
      id="konten"
      className="mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col justify-center px-4 py-16"
    >
      <div>
        <div className="rounded-2xl bg-lamp p-7 sm:p-9">
          <Icon
            className={`size-9 ${
              result.status === 'updated'
                ? 'text-night'
                : 'text-status-dibooking'
            }`}
            aria-hidden
          />
          <h1 className="mt-5 text-[1.5625rem] leading-tight">
            {statusText.heading}
          </h1>
          <p className="mt-3 text-lamp-muted">{statusText.detail}</p>
        </div>

        {diagnostics ? (
          <>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">{text.labels.source}</dt>
                <dd className="mt-0.5 font-semibold">
                  {text.sourceLabel[diagnostics.source]}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{text.labels.counts}</dt>
                <dd className="num mt-0.5 font-semibold">
                  {text.countSummary(diagnostics.lokasi, diagnostics.kamar)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {text.labels.language}
                </dt>
                <dd className="mt-0.5 font-semibold">
                  {text.languageName[diagnostics.bahasa]}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {text.labels.currency}
                </dt>
                <dd className="num mt-0.5 font-semibold">
                  {diagnostics.mata_uang}
                </dd>
              </div>
            </dl>

            <section className="mt-6">
              {diagnostics.problems.length === 0 ? (
                <p className="rounded-lg bg-secondary p-4 text-sm font-semibold">
                  {text.noProblems}
                </p>
              ) : (
                <div className="rounded-lg bg-status-dibooking-surface p-4">
                  <p className="text-sm font-semibold text-status-dibooking">
                    {text.problemsHeading}
                  </p>
                  <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-status-dibooking">
                    {diagnostics.problems.map((problem, index) => (
                      <li key={`${problem.tab}-${problem.code}-${index}`}>
                        {formatProblem(problem, locale)}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {diagnostics.notes.length > 0 ? (
                <div className="mt-4 rounded-lg bg-secondary p-4">
                  <p className="text-sm font-semibold">
                    {text.optionalHeading}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {diagnostics.notes.map((note, index) => (
                      <li key={`${note.tab}-${note.code}-${index}`}>
                        {formatProblem(note, locale)}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <Button
                type="button"
                variant="outline"
                size="lg"
                className="mt-6 h-12 w-full text-base"
                onClick={handleCopy}
              >
                <Copy className="size-4" aria-hidden />
                {copied ? text.copied : text.copy}
              </Button>
            </section>
          </>
        ) : null}

        <Button asChild size="lg" className="mt-4 h-14 w-full text-base">
          <Link to="/">{text.openSite}</Link>
        </Button>
      </div>
    </main>
  )
}
