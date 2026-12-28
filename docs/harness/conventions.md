# Conventions

## #naming

| Thing               | Style                                                                  |
| ------------------- | ---------------------------------------------------------------------- |
| components          | PascalCase fn, kebab-case file (`room-type-card.tsx`)                  |
| fns / vars          | camelCase                                                              |
| lib files           | kebab-case, one concern per file                                       |
| Sheet-derived types | keep the Sheet's Indonesian names (`Kamar`, `Lokasi`, `harga_bulanan`) |
| UI copy             | `src/lib/i18n/*.ts`, Indonesian (`id`) and English (`en`)              |

Sheet-shaped identifiers stay Indonesian on purpose: they map one-to-one to
columns the owner sees. Renaming them breaks that correspondence and the docs.

## #imports

Absolute via `#/` (`#/lib/select`, `#/components/photo`). `@/` also resolves.
No relative import past one level. Never import `#/lib/sheet` from a component.

## #component

- Presentation only. No fetching, no `process.env`, no business rules that
  belong in `select.ts`.
- Props typed inline; no `any`, no `React.FC`.
- Server-rendered by default. `useState` is fine (this is SSR, not RSC), but
  only for real interaction — the filter toggle, not derived data.
- Every interactive element needs a visible focus state and an accessible name.
  Icon-only controls need `aria-label`; decorative icons need `aria-hidden`.

## #route

Each route file owns: `loader` (a server fn), `headers` (see architecture
#caching), `head` (title + description + OG, built from real data), and the
component. Catalogue routes live under `src/routes/{-$locale}/`; the unprefixed
URL serves the main language from `config.bahasa` and `/en` or `/id` selects the
other. Locale resolution lives in `src/lib/i18n/locale.ts`. Not-found renders
inside the normal shell.

## #shadcn

`src/components/ui/**` is owned code, not a dependency. Customise it freely,
but keep it token-driven — never hardcode a colour there. Add new primitives
with `npx shadcn@latest add <name>`; don't hand-write one that exists upstream.

## #design-tokens

**Default tokens live in `src/styles.css`. Owner colours come from
`src/lib/theme.ts`.** A colour, radius, or font declared anywhere else is a G1
failure. The owner may set `warna_utama` and `warna_aksen` in the Sheet
`config`; `themeVars` in `src/lib/theme.ts` converts valid `#rrggbb` values into
CSS token overrides at runtime and adjusts contrast so text stays readable.
Blank or malformed colours leave the tokens at their stylesheet defaults.

The approved look, with exact values, is
[`docs/design/direction.md`](../design/direction.md).

- Lamp yellow (`lamp`, `lit`) and night green (`night`, `wall`, `roof`) on
  white. Text on lamp uses `lamp-muted` for secondary copy, text on night uses
  `night-muted`. The primary button is night. Do not introduce another hue.
- Status colours are semantic, not decorative: `--status-kosong` available,
  `--status-dibooking` reserved, `--status-terisi` occupied. Colour is never the
  only cue: pair it with the icon, label or fill style from `status-badge.tsx`;
  the label comes from `sharedText[locale].status`.
- One radius scale, driven by `--radius`: `sm` tag 10, `md` window 11, `lg`
  button 14, `xl` room photo 24, `2xl` hero photo 32.
- Gabarito (`font-display`, applied to `h1`-`h3`) for headings, prices and the
  brand; Figtree for everything else. `.num` adds tabular figures to prices,
  room codes, sizes and counts, anything a reader compares down a column. No
  monospace.
- Page content sits in `max-w-page` with 40px gutters, 20px on mobile.
- Motion uses `ease-home`. `.lamp-on` is the one authored moment: a lit window
  switching on as it scrolls into view.
- One light theme. No dark mode: no `prefers-color-scheme` token block, no
  `.dark` class, no toggle, no JS. The `dark` custom-variant is pinned to a
  selector that never appears, so the `dark:` utilities left in the shadcn
  primitives stay inert.
- Mobile first: the room map and type grid must stay usable at 390px, and no
  page may scroll horizontally at any width. Long floor rows in the home page's
  house band scroll sideways inside their own row, not the page.

## #copy

- UI copy is bilingual: Indonesian (`id`) and English (`en`) live together in
  `src/lib/i18n/*.ts` (`shared.ts`, `home.ts`, `location.ts`, `purge.ts`) and
  are selected by the active locale. Never hardcode user-facing text in a
  component.
- The Sheet has no automatic translation. Text filled in one language is used
  in both versions until the other-language field is filled
  (`localizeCatalog` in `src/lib/localize.ts`).
- No em-dashes anywhere visible; use a comma, a period, or a hyphen.
- Never name a person or role behind the WhatsApp number. It may be the owner's
  or a shared line; "penjaga kos" claims something we cannot guarantee.
- Prices via `formatPrice(value, locale, currency)` (`src/lib/format.ts`) with
  the locale and `config.mata_uang`. Never hand-format a price string; zero or
  blank shows `Tanya kami` / `Ask us`.
- Status display labels come only from `sharedText[locale].status`.
- One label per intent. `sharedText[locale].contactCta` ("Chat via WhatsApp") is
  the contact CTA everywhere; don't invent a synonym per section.
- Docs quote screen labels exactly as they appear in `src/lib/i18n/*.ts`.

## #generated

Never hand-edit:

| File                               | Regenerate with                                                   |
| ---------------------------------- | ----------------------------------------------------------------- |
| `src/routeTree.gen.ts`             | `npm run build` (not `tsr generate`; it drops the Register block) |
| `src/data/snapshot.json`           | `SHEET_ID=... npm run snapshot` (the dev seed, not a fallback)    |
| `docs/kozy-sheet-template.xlsx`    | `python3 scripts/make-sheet-template.py`                          |
| `docs/kozy-sheet-template-en.xlsx` | `python3 scripts/make-sheet-template.py --lang en`                |
| `package-lock.json`                | npm                                                               |

The `.xlsx` templates are built from `snapshot.json` (Indonesian) and
`scripts/sample-en.json` (English); refresh the seeds first. The data tabs are
formula-free on purpose; the read-only `🔒 Ringkasan` / `🔒 Summary` tab carries
the count and lowest-price formulas, and tests read both templates back.

## #docs-language

UI copy exists in Indonesian and English. The client docs come in pairs:
`docs/sop-client.md` and `docs/sheet-template.md` are Indonesian;
`docs/owner-guide.md` and `docs/sheet-template-en.md` are English.
`docs/setup-with-ai.md` is English and `docs/panduan-ai.md` is Indonesian.
`docs/harness/**`, `docs/design/**`, `README.md`, and code comments stay
English. When UI copy changes, update the quoted labels in both client guides
so they still match the screen.
