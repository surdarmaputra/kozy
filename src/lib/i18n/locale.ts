import { notFound } from '@tanstack/react-router'

export type Locale = 'id' | 'en'

/** Resolves the optional locale path segment against the site's main language.
 *  `undefined` is the main language, the other language returns itself, the
 *  main language's own prefix returns `null` so the caller redirects to the
 *  unprefixed URL, and anything else is a 404. */
export function resolveLocale(
  param: string | undefined,
  main: Locale,
): Locale | null {
  if (param === undefined) return main
  if (param !== 'id' && param !== 'en') throw notFound()
  return param === main ? null : param
}
