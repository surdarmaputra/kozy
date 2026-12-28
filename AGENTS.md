---
title: kozy
stack: TanStack Start · Tailwind v4 · shadcn/ui · Zod · Vitest · Vercel · Netlify
---

A multi-location room catalogue. Availability is read from a Google Sheet at
request time, server-rendered, cached at the CDN edge (Vercel or Netlify). The
owner edits the Sheet from a phone; nothing here redeploys. **The Sheet is the
admin panel.**

## The loop

`npm run verify` is the single gate. Same steps as CI, same order.

```
npm run verify                 # check → lint → typecheck → test → build → route-tree drift
npm run dev                    # dev server :3000
npm run snapshot               # SHEET_ID=... refresh the dev seed src/data/snapshot.json
npm run check:sheet -- <link>  # validate a live Sheet (falls back to SHEET_ID)
```

`docs/setup-with-ai.md` is the agent-facing path from an empty machine to a
live site; keep its commands and Sheet references current.

**Run it after every change. Never report work done without a green run.**
Never disable or narrow a check to make it pass. If a rule looks wrong, say so;
do not route around it. A gate bypassed once is bypassed always.

## Session start

1. `git status` + current branch
2. identify the task
3. load only the harness sections the changed paths map to (below)
4. confirm scope before coding

## Harness refs

Diff-driven. Load ONLY sections matching changed paths, never a whole doc.

| Changed path                                                 | Doc · sections                                                |
| ------------------------------------------------------------ | ------------------------------------------------------------- |
| `src/lib/{csv,schema,tabs,sheet,select,store}.ts`            | architecture.md · #sheet-contract #resilience #server-only    |
| `src/lib/check-sheet.ts`                                     | architecture.md · #sheet-contract · testing.md · #unit        |
| `src/lib/{catalog,http}.ts`                                  | architecture.md · #server-fns #caching                        |
| `src/routes/**`                                              | architecture.md · #routing #caching · conventions.md · #route |
| `src/components/**`                                          | conventions.md · #component #design-tokens #copy              |
| `src/components/ui/**`                                       | conventions.md · #shadcn                                      |
| `src/lib/theme.ts`                                           | conventions.md · #design-tokens                               |
| `src/lib/i18n/**`                                            | conventions.md · #copy                                        |
| `src/data/snapshot.json` · `scripts/**`                      | architecture.md · #resilience · conventions.md · #generated   |
| `docs/**`                                                    | conventions.md · #docs-language                               |
| any new `src/lib/*.ts`                                       | testing.md · #unit                                            |
| `.github/workflows/**`                                       | architecture.md · #ci                                         |
| `vercel.json` · `netlify.toml` · `api/**` · `vite.config.ts` | architecture.md · #caching #resilience                        |

## Guardrails

G1 — Harness compliance (strict, no command)
Classify each changed file by path → load matching sections → check every
changed file against them. One violation = FAIL. On FAIL: list violations
with file+line, fix all, re-run G1 from scratch. Doubt = fail.
Auto-fail: `any` · relative imports past one level · new `src/lib/*.ts` with
no test · a new colour outside `src/styles.css` or the owner override in
`src/lib/theme.ts` · hand-edited `src/routeTree.gen.ts` · a Sheet column or
status value renamed.

G2 — `npm run check` (prettier). Never widen `.prettierignore` to pass.
G3 — `npm run lint` (eslint).
G4 — `npm run typecheck`. Fix types; `any` is never the escape.
G5 — `npm test` (vitest). Fix code, not tests, unless the test is wrong.
G6 — `npm run build`. Imports/exports/config only, no logic changes.
G7 — Route-tree drift. `src/routeTree.gen.ts` is generated **by the build**,
not by `tsr generate` (the CLI omits the Register block). Never hand-edit.

Always: no secrets in code · no `console.log` in shipped code · no unused deps.
The refresh secret (`PURGE_SECRET`) may live in the Sheet guide tab: it can
only trigger a cache re-read at `/purge?secret=`, never read private data or
change anything. Any other secret never goes in the Sheet or the repo.

## Non-negotiables

**The Sheet contract is frozen, with English aliases.** Canonical tabs are
`config` `lokasi` `kamar` `denah`; English tab names (`locations`, `rooms`,
`floor_plan`) and English column, config-key, status, direction, and marker
names are accepted as aliases (`src/lib/tabs.ts`, the alias maps in
`src/lib/schema.ts` and `src/lib/check-sheet.ts`). Canonical columns stay
Indonesian; renaming a canonical column or status value is a breaking change
to a file this repo does not control. Only `config` and `lokasi` are required;
`kamar` and `denah` are optional and the site hides what is blank. Status
values `kosong` `dibooking` `terisi` map to English aliases `available`
`booked` `occupied` and are displayed only through
`sharedText[locale].status` (`src/lib/i18n/shared.ts`); read it before adding
a status anywhere.

**A Sheet read failure is an outage, never "no rooms".** `kamar` and `denah`
tabs that are genuinely absent or empty mean an optional tab; a network, HTTP,
HTML, or empty-`lokasi` failure throws in `readCatalog` so the last good copy
stays on screen. Never turn a failed fetch into an empty room list.

**Owner colours come from the Sheet.** `config.warna_utama` and
`config.warna_aksen` are converted to CSS token overrides at runtime by
`themeVars` in `src/lib/theme.ts`, with contrast adjustment; blank or
malformed values keep the defaults in `src/styles.css`. No other hardcoded
colour outside `src/styles.css` and `src/lib/theme.ts`.

**Run `npm run check:sheet -- <id-or-link>` before deploying a new or edited
Sheet.** It validates against the same schemas and prints one plain line per
problem; a missing `denah` tab is only a note.

**A bad row never blanks a page, but wrong data is worse than none.** Rows
validate one at a time; a failure is skipped and reported at `/purge`, never
thrown. On a failed fetch: skip-row → last good copy (`src/lib/store.ts`:
memory → `CACHE_DIR` file) → the snapshot baked at build time
(`virtual:build-snapshot`) → a friendly unavailable page at HTTP 200 → CDN
stale-while-revalidate. The baked snapshot is real Sheet data, emitted only when
the build actually read the Sheet. The committed `snapshot.json` is **not** in
this chain — it is sample data, rendered only when `SHEET_ID` is unset.

**`src/lib/sheet.ts` and `src/lib/store.ts` are server-only.** `sheet.ts`
carries the fetch and the dev-seed import; `store.ts` carries the file
persistence. Components import selectors from `src/lib/select.ts`
instead. Check after changing any of them:
`grep -l "Pogung\|Kozy Canggu" dist/client/assets/*.js` must find nothing.

**Every catalogue route sends `sheetCacheHeaders`** from `src/lib/http.ts` when
its loader resolved to data (`noStoreHeaders` when it resolved to `null`). A
route without either silently drops to no CDN caching.

**Type facilities are an intersection**, never a union — a card must not
promise a facility some rooms of that type lack.

**Every WhatsApp link carries its own context** (room code, type, price). That
prefill is the conversion mechanism, not decoration.

## Layout

```
src/
├── routes/          file-based; `{-$locale}/index.tsx` → `/`, `{-$locale}/locations.$slug.index.tsx` → `/locations/:slug`
│   │                unprefixed wrappers `index.tsx`, `locations.$slug.index.tsx` reuse the same loaders
│   └── purge.tsx    → `/purge`
├── components/      presentational; ui/ is shadcn (owned, customised)
├── lib/
│   ├── csv.ts       RFC 4180 parser, stripOptionalSuffix
│   ├── schema.ts    zod row schemas, alias maps, per-row parse
│   ├── tabs.ts      gviz tab fetch, Indonesian and English tab aliases
│   ├── check-sheet.ts  pure Sheet validation for `npm run check:sheet`
│   ├── sheet.ts     SERVER ONLY: fetch, 60s cache, last-good fallback
│   ├── store.ts     SERVER ONLY: last-good persistence (memory/file)
│   ├── select.ts    pure selectors, safe to import anywhere
│   ├── catalog.ts   server fns (loadCatalog, purgeSheetCache)
│   ├── http.ts      sheetCacheHeaders, noStoreHeaders
│   ├── localize.ts  per-locale text and list selection with fallback
│   ├── format.ts    formatPrice (locale + config currency)
│   ├── theme.ts     themeVars from Sheet config colours
│   ├── wa.ts        WhatsApp links with room/type/location context
│   ├── photo.ts     Drive photo URL resolution
│   ├── utils.ts     cn helper
│   └── i18n/        UI copy in id and en: home.ts, location.ts, shared.ts, purge.ts, locale.ts
├── data/snapshot.json   dev seed (SHEET_ID unset only); regenerate, never hand-edit
└── styles.css       ALL default design tokens live here; Sheet colours override via lib/theme.ts
docs/                 setup-with-ai.md (English agent path), owner guides (ID + EN), Sheet templates, harness/ (English)
scripts/
├── make-sheet-template.py  builds both client .xlsx templates from JSON snapshots
├── sample-en.json          sample data for the English template
├── check-sheet.mjs         fetches the tabs for check-sheet.ts
└── snapshot.mjs            refreshes the dev seed from the live Sheet
```

## Gotchas

- `#/*` → `src/*` (package.json imports + tsconfig paths). `@/*` also resolves.
- Build runs without `SHEET_ID` on purpose and serves the dev seed (`source: 'seed'`). Keep it that way.
- With `SHEET_ID` set, the build also bakes the Sheet into `virtual:build-snapshot` as the last-resort fallback. A failed read warns and bakes `null`; it never fails the build.
- `/purge` needs `PURGE_SECRET`; without it the page says so rather than 500ing. The refresh secret may sit in the Sheet guide tab because it only triggers a re-read.
- Routes live under `src/routes/{-$locale}/`: the unprefixed URL serves the main language (`config.bahasa`, default `id`), and the other language is prefixed `/en` or `/id`. `resolveLocale` in `src/lib/i18n/locale.ts` redirects a main-language prefix and 404s an unknown one.
- UI copy lives in `src/lib/i18n/*.ts` in both Indonesian and English. Never hardcode user-facing text in a component.
- One light theme only. No dark mode, no `prefers-color-scheme` override, no class, no JS, no toggle. Owner colours from `config` override tokens through `src/lib/theme.ts`.
- `devtools()` stays first in `vite.config.ts`.
- `.agents/` and `.claude/` are vendored skills; prettier ignores them.
- Two hosts: Vercel uses `vercel.json` and `api/index.mjs`; Netlify uses
  `netlify.toml` and `npm run build:netlify` (the normal build is Vercel's).
- `docs/setup-with-ai.md` and `docs/panduan-ai.md` are the English and Indonesian
  agent-facing setup paths; `docs/sop-client.md` and `docs/sheet-template.md` are
  the Indonesian owner docs; `docs/owner-guide.md` and `docs/sheet-template-en.md`
  are their English pair.
- `my-kost.*` is where guided setup writes `my-kost.json` and
  `my-kost.xlsx`; they are gitignored and must never be committed.

## Skills

| Task                           | Skill                   |
| ------------------------------ | ----------------------- |
| Any UI or design change        | `design-taste-frontend` |
| Writing a commit, syncing a PR | `conventional-commit`   |
| Stress-testing a plan          | `grill-me`              |

## Defaults

- Smallest change that does the job. One concern per change.
- Say when unsure. A flagged uncertainty beats a confident wrong answer.
- No scope creep. Don't add a feature because the framework supports it.
- UI copy lives in `src/lib/i18n/*.ts` in Indonesian and English.
  `docs/harness/**`, `docs/design/**`, `docs/setup-with-ai.md`,
  `docs/owner-guide.md`, `docs/sheet-template-en.md`, `README.md`, and code
  comments stay English; `docs/sop-client.md`, `docs/sheet-template.md`, and
  `docs/panduan-ai.md` stay Indonesian.
