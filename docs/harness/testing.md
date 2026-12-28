# Testing

## Shape

Vitest only, no browser runner, no e2e. The risk in this project is **parsing
someone else's spreadsheet**, so that is where the tests are. UI is verified by
running the built SSR bundle and looking at it, not by snapshot tests that
would freeze markup nobody has reviewed.

## #unit

Location: `src/lib/__tests__/<area>.test.ts`. Any new `src/lib/*.ts` needs
coverage in the same run — e.g. `store.ts` has `store.test.ts` (persist/recall
round-trip, file recall after the in-memory copy is dropped, corrupt or
empty-`lokasi` file rejected, silent degrade on an unwritable dir).

Test the values a real sheet produces, not the happy path:

- messy cells — `"Rp 1.450.000"`, `" KOSONG "`, `"Deluxe AC "`, blank
- quoting — commas, newlines and doubled quotes inside a field
- header drift — casing and stray whitespace in row 1
- English aliases — English tabs (`locations`, `rooms`, `floor_plan`), column
  and config names, `available`/`booked`/`occupied`, compass and markers
- localization — one filled language falls back into both, `_id`/`_en` fields
  never split one room type into two
- theme — owner hex colours override tokens and adjust contrast; blank or
  malformed colours keep the defaults
- unknown enum — an unrecognised `status` must fall back to `terisi`, never
  make a room look bookable
- skip-row — one bad row drops, its neighbours survive, its row number is
  reported
- selectors — inactive rows excluded, vacancy counts, price range, facility
  intersection, floor grouping
- WhatsApp links — the room code, location name and price all reach the message
- templates — both `.xlsx` templates pass `checkSheet` and keep formula-free
  data tabs; only `🔒 Ringkasan` / `🔒 Summary` carries formulas

Fix the code, not the test, unless the test encodes the wrong rule.

## #manual

Some things tests here do not cover. Check them by hand when touched:

```bash
npm run build
SHEET_ID=broken PURGE_SECRET=x node <serve dist/server/server.js>
```

- no `SHEET_ID` renders every page from the dev seed (`source: 'seed'`)
- `/` and `/en` (or `/id` when `config.bahasa` is `en`) render the same data in
  the selected language; a main-language prefix redirects to the unprefixed URL
- a broken `SHEET_ID` with a warm `.cache/catalog.json` renders `source: 'cache'`;
  clear `.cache/` and a build with no baked snapshot shows the friendly
  unavailable page at HTTP 200 with `Cache-Control: no-store` on every catalogue
  route
- `/purge` reports source, counts, and Sheet problems/notes in plain language
  in the page language, and "could not be read" when the Sheet is unreachable
  and nothing is saved
- owner colours in `config` override the theme tokens and blank colours keep the
  defaults; the home page shows one window row per floor, long rows scroll
  sideways, and more than 6 locations sit behind the show-all button
- `Vercel-CDN-Cache-Control: max-age=60` and `Netlify-CDN-Cache-Control:
public, max-age=60` are on catalogue routes that resolved to data
- no seed strings in `dist/client/assets/*.js`
- the one light theme holds even with the OS set to dark, 390px and 1440px, no
  horizontal scroll

## #fixtures

Build fixtures with `parseRows` and the real schemas rather than hand-written
object literals, so a schema change surfaces in the tests instead of silently
diverging from what the parser actually produces.
