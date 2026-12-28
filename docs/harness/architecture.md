# Architecture

## Layers

| Layer                          | Responsibility                                                        |
| ------------------------------ | --------------------------------------------------------------------- |
| `src/routes/**`                | loader + head + headers + page composition                            |
| `src/lib/catalog.ts`           | server fns, the only bridge from route to Sheet                       |
| `src/lib/sheet.ts`             | fetch, 60s cache, last-good fallback. **Server only**                 |
| `src/lib/store.ts`             | last-good persistence: memory, file. **Server only**                  |
| `src/lib/{csv,schema,tabs}.ts` | parse, validate and fetch raw rows, Indonesian tabs + English aliases |
| `src/lib/select.ts`            | pure selectors over a parsed catalogue                                |
| `src/lib/localize.ts`          | per-locale text and list selection with fallback                      |
| `src/lib/theme.ts`             | owner Sheet colours → CSS token overrides                             |
| `src/lib/i18n/*`               | UI copy for `id` and `en`                                             |
| `src/components/**`            | presentation only, no fetching, no `process.env`                      |

Import direction is one way: routes → catalog → sheet → tabs/store → schema/csv.
Components may import `select.ts` and `i18n/*`, never `sheet.ts`, `store.ts`, or
`catalog.ts` internals.

## #sheet-contract

Only `config` and `lokasi` are required. `kamar` (rooms) and `denah` (floor
plan) are optional: rooms, prices, sizes, floors, photos, and the floor plan may
be blank, and the site hides the sections that are blank. Read as CSV via gviz.
No GCP project, no API key; the Sheet is shared "Anyone with the link, Viewer".

Canonical Indonesian tabs and columns are frozen. `src/lib/tabs.ts` fetches the
Indonesian tabs first, and falls back to the English tab names (`locations`,
`rooms`, `floor_plan`) when `lokasi` is not recognised. English column,
config-key, status, direction, and marker names are accepted aliases in the
maps in `src/lib/schema.ts` (`columnAliases`, `statusAliases`, `arahAliases`,
`planMarkerAliases`) and `src/lib/check-sheet.ts`; canonical record keys stay
Indonesian.

```
config: key, value
        keys: brand, tagline, wa_default, alamat_kantor, bahasa, mata_uang,
              warna_utama, warna_aksen, judul_utama, judul_kamar,
              judul_ketersediaan, judul_kontak, teks_kontak
              (+ _id / _en variants for text keys)
lokasi: slug, nama, alamat, gmaps_url, lat, lng, deskripsi, fasilitas,
        nomor_wa, foto_urls, aktif, deskripsi_id, deskripsi_en,
        fasilitas_id, fasilitas_en
kamar:  kode, lokasi_slug, lantai, luas_m2, tipe, harga_bulanan, status,
        fasilitas, foto_urls, catatan, aktif, tipe_id, tipe_en,
        fasilitas_id, fasilitas_en, catatan_id, catatan_en   (optional tab)
denah:  lokasi_slug, lantai, baris, sel, arah                (optional tab)
```

Column semantics that are easy to get wrong:

- `aktif=FALSE` hides a row; a blank `aktif` cell also parses as false (the
  template marks it required). Rows are never deleted.
- `nomor_wa` may be blank → falls back to `config.wa_default`.
- `status` is `kosong | dibooking | terisi`, with English aliases `available |
booked | occupied`; an unknown or blank value falls back to `terisi`. The
  display label comes only from `sharedText[locale].status`
  (`src/lib/i18n/shared.ts`).
- `tipe` is free text on purpose: it is how the owner names room types without
  a deploy; a blank value becomes `Standard`.
- `fasilitas` and `foto_urls` are comma-separated, split at parse time.
- Rooms sharing a `tipe` are one product. Their facilities are intersected,
  never unioned, so a type card cannot oversell.
- Second-language text uses `_id` / `_en` fields (`localizeCatalog` in
  `src/lib/localize.ts`). The plain field is the main language from
  `config.bahasa`; if the other-language field is blank, the filled text is
  used in both languages. There is no automatic translation.
- Owner colours: `warna_utama` / `warna_aksen` (hex `#rrggbb`) become token
  overrides through `themeVars` in `src/lib/theme.ts`, contrast-adjusted; blank
  or malformed values keep the defaults in `src/styles.css`.

`denah` is additive and **fetched tolerantly**: `fetchSheetTabs` turns a missing
or unrecognised tab into an empty CSV, and `readCatalog` maps a failed `denah`
fetch to `[]` inside its record build, so a missing tab, revoked share, or
non-CSV response on it alone yields no drawing rather than failing the whole
read. Each row is one visual row of a floor; `sel` is comma-separated cell
tokens (a room `kode`, one of `pintu|tangga|lift|lorong`, `.` for a gap, or free
text shown as a labelled spot). `floorPlansFor` (`src/lib/select.ts`) turns the
rows into one drawing per floor; a floor with no rows is absent from the result
and `RoomMap` renders it as the plain per-floor listing. An active room no cell
references is returned in `unmapped` so a typo cannot hide it. A last-good copy
saved before this tab existed has no `denah` key — read it as `catalog.denah ??
[]` (`store.ts` `recall` also backfills `[]`).

## #resilience

Five layers. All must keep working; a change that weakens one is a regression
even when tests pass. The guiding rule: **a stale-but-real copy beats an error,
and an honest error beats wrong data.**

1. **Skip the row.** `parseRows` validates each row alone. A failure is pushed
   to `skipped` with its 1-based sheet row number and reported at `/purge`.
   Nothing throws.
2. **Last good copy.** Fetch failure, revoked sharing, non-CSV response, an
   empty `lokasi` tab, or a failed `kamar` fetch → the last catalogue that was
   read successfully, from `src/lib/store.ts`: in-process memory, then a file
   under `CACHE_DIR` (default `.cache/`, `/tmp/kozy-cache` when `VERCEL`,
   `NETLIFY` or `AWS_LAMBDA_FUNCTION_NAME` is set). Served with
   `source: 'cache'`. `store.persist()` writes both on every successful fetch;
   `clearCatalogCache()` (a `/purge`) never evicts them. A failed `kamar` read
   is an outage, never "no rooms": `readCatalog` throws so the last good copy
   stays on screen. A genuinely missing or empty `kamar` tab is optional and
   means the location has no rooms yet.
3. **Build-time snapshot.** Neither survives a cold instance, so the
   `build-snapshot` plugin in `vite.config.ts` reads the Sheet at build time and
   inlines it into the server bundle as `virtual:build-snapshot`. Served with
   `source: 'cache'`. It is emitted **only** when that build actually reached the
   Sheet: with no `SHEET_ID`, or on a failed read, the module is `null`, so the
   sample seed can never stand in for real inventory. As stale as the last
   deploy.
4. **Friendly unavailable page.** Nothing has ever been read successfully and no
   snapshot was baked (a first deploy before the Sheet is shared) →
   `getCatalog()` returns `null` and each catalogue route renders
   `CatalogUnavailable` inside the normal shell at HTTP 200 with `no-store`.
5. **Stale-while-revalidate.** The CDN serves the last good HTML during
   revalidation.

`src/data/snapshot.json` is **not** a resilience layer. It is a dev seed,
rendered (`source: 'seed'`) only when `SHEET_ID` is unset — local dev and the
CI build. Regenerate with `npm run snapshot`; never hand-edit.
`scripts/make-sheet-template.py` rebuilds both client `.xlsx` templates from
`snapshot.json` and `scripts/sample-en.json` so they cannot drift.

Load on Google is one fetch per tab per 60 seconds per instance, constant with
traffic. Do not add a per-request fetch.

## #server-only

`sheet.ts` reads `process.env.SHEET_ID` and dynamically imports the dev seed;
`store.ts` uses `node:fs/promises`. Neither may reach the
browser. `createServerFn` in `catalog.ts` strips the handler from the client
bundle; importing `sheet.ts` or `store.ts` from a component defeats that.

Check after touching any of them:

```bash
npm run build && grep -l "Kozy Canggu" dist/client/assets/*.js   # must find nothing
```

## #server-fns

`loadCatalog` and `purgeSheetCache` in `src/lib/catalog.ts`. Route loaders call
these, never `getCatalog` directly. `loadCatalog` resolves to `Catalog | null`
(`null` = Sheet unreachable and no saved copy). `purgeSheetCache` validates its
secret, clears the in-process cache (not the persisted copy), then re-reads so
`/purge` can report what the Sheet actually returned, including "could not be
read" when the re-read is `null` and Sheet check problems/notes in the page
language. There is no CDN purge: the edge copy carries a 60-second TTL and ages
out on its own. `PURGE_SECRET` may be stored in the Sheet guide tab because it
only grants this re-read, never data access or edits; any other secret must
never live in the Sheet or the repo.

## #routing

File-based under `src/routes/{-$locale}/`. The optional `{-$locale}` segment is
resolved by `resolveLocale` (`src/lib/i18n/locale.ts`) against the main
language from `config.bahasa` (default `id`): unprefixed URLs serve the main
language, the other language uses `/en` or `/id`, a main-language prefix
redirects to the unprefixed URL, and any other prefix throws not-found.

- `{-$locale}/index.tsx` → `/` or `/<locale>`
- `{-$locale}/locations.$slug.index.tsx` → `/locations/:slug` or
  `/<locale>/locations/:slug`
- `index.tsx` and `locations.$slug.index.tsx` are unprefixed wrappers that
  reuse the same loaders, heads, and headers so existing links keep their hrefs
- `purge.tsx` → `/purge` (unprefixed, `noindex`)

Slugs are matched against Sheet contents at request time, so a new location
needs no route and no deploy. Room types have no route of their own: the
location page groups by the `tipe` column and shows every type's detail inline,
in a dialog. A missing slug renders a friendly not-found page inside the normal
shell, not a thrown 404: the Sheet is user-edited and typos are expected.

## #caching

Every catalogue route returns `sheetCacheHeaders` from `src/lib/http.ts` when
its loader resolved to data:

```
Vercel-CDN-Cache-Control: max-age=60, stale-while-revalidate=86400
Netlify-CDN-Cache-Control: public, max-age=60, stale-while-revalidate=86400
Cache-Control: public, max-age=0, must-revalidate
```

Both CDN headers are sent together; each host reads its own and ignores the
other. When the loader resolved to `null` (the unavailable page) the route
returns `noStoreHeaders` instead, so recovery is visible the moment the Sheet
is back:
`headers: ({ loaderData }) => loaderData == null ? noStoreHeaders : sheetCacheHeaders`.

`/purge` is the exception and sends `no-store` on both CDN headers plus
`X-Robots-Tag: noindex`. Route-level `headers()` does reach the response through
the Vercel adapter in `api/index.mjs` (verified by invoking the built SSR
bundle) and through the Netlify function generated by the TanStack Start
plugin.

## #ci

`.github/workflows/ci.yml` runs the same steps as `npm run verify`, on push to
`main` and on every PR. If you add a gate, add it to both or they drift.
`build:netlify` runs before the normal `build`, so both Netlify and Vercel
outputs are exercised and `dist/` ends as the normal build. The builds run
without `SHEET_ID` deliberately, so CI exercises the dev-seed path
(`source: 'seed'`).
