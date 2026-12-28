# Kozy

A multi-location room catalogue. Availability is read from a Google Sheet at
request time and served as SSR HTML cached at the CDN edge. **The Sheet is the
admin panel.** There is no CMS and no database. Every page works in Indonesian
and English.

## Set up with an AI agent

Paste the prompt below into any AI chat, free web chat or coding agent. It
reads the guide, asks for one thing at a time, and takes you from nothing to a
checked, live site. Each prompt asks the AI to request the guide text if it
cannot open the link.

**Bahasa Indonesia**

```text
Saya mau punya website untuk kos saya.
Saya belum bisa coding, jadi jelaskan dengan bahasa sederhana.
Baca https://raw.githubusercontent.com/surdarmaputra/kozy/main/docs/panduan-ai.md dan ikuti semua langkahnya.
Kalau link itu tidak bisa dibuka, minta saya menempelkan teks panduannya.
Tanyakan semua data yang kamu butuhkan kepada saya, jangan mengarang.
Jangan berhenti sampai website-nya online dan sudah dicek.
```

**English**

```text
I want a website for my kost (boarding house).
I have no coding background, so explain everything in simple language.
Read https://raw.githubusercontent.com/surdarmaputra/kozy/main/docs/setup-with-ai.md and follow every step.
If you cannot open the link, ask me to paste the guide text.
Ask me for all the information you need; never invent data.
Do not stop until the website is online and checked.
```

### Deploy buttons

Both buttons copy the repository into your own GitHub account and ask for the
two environment variables. Netlify is recommended for the free plan. Vercel's
free plan is limited to personal or non-commercial use in Vercel's terms, so a
kost business needs a paid Vercel plan. Check the current terms before
choosing.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/surdarmaputra/kozy)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsurdarmaputra%2Fkozy&env=SHEET_ID,PURGE_SECRET&envDescription=SHEET_ID%20is%20the%20Sheet%20id%20between%20/d/%20and%20/edit%3B%20PURGE_SECRET%20is%20the%2032%2B%20character%20letters-and-digits%20secret)

## How sheet edits take effect

Edit a cell in the Sheet, save, and the site catches up automatically in about
**1–2 minutes**. To apply an edit immediately, open the purge URL:

```
https://<your-domain>/purge?secret=<PURGE_SECRET>
```

Bookmark it as "Refresh website". Opening it clears the server cache so the
next visitor sees the latest data at once. `PURGE_SECRET` is set in Vercel or
Netlify.

## Manual setup

Prefer an agent? Use the prompt above. To do it by hand:

1. **Prepare the Google Sheet.** Upload the Indonesian template
   [`docs/kozy-sheet-template.xlsx`](docs/kozy-sheet-template.xlsx) or the
   English template
   [`docs/kozy-sheet-template-en.xlsx`](docs/kozy-sheet-template-en.xlsx) to
   Google Drive, open it as Google Sheets, and fill the data tabs. The required
   tabs are `config`, `lokasi`/`locations` (locations), and `kamar`/`rooms`
   (rooms); `denah`/`floor_plan` (optional floor plan) is optional. English
   tab, column, and status names are accepted alongside the Indonesian ones.
   Fill at least the brand, WhatsApp number, and one location; the site hides
   blank optional data. The workbook's `Mulai di sini` / `Start here` tab and
   [`docs/sheet-template.md`](docs/sheet-template.md) explain every column.
   Set the main language with `bahasa`/`main_language` (`id` or `en`) and the
   currency with `mata_uang`/`currency` (a 3-letter ISO code, default `IDR`).
   The Indonesian template starts with `id`/`IDR`; the English template starts
   with `en`/`USD`. Share it **Anyone with the link > Viewer** and copy the
   Sheet ID (between `/d/` and the next `/` in the link).
2. **Run locally:**

   ```bash
   npm ci
   cp .env.example .env   # set SHEET_ID and PURGE_SECRET
   npm run dev            # http://localhost:3000
   ```

   Open `http://localhost:3000/purge?secret=<PURGE_SECRET>` and confirm the
   source is **Google Sheet (langsung)** or **Google Sheet (live)** (matching
   the main language). Without `SHEET_ID`, the app serves the sample data in
   `src/data/snapshot.json` so you can browse the UI immediately.

3. **Check the Sheet:**
   `npm run check:sheet -- "<sheet-link>"`. Fix every printed line until it
   reports `Sheet OK: ...`. Without an argument it uses `SHEET_ID` from `.env`.

4. **Deploy** to either host. Both need `SHEET_ID` and `PURGE_SECRET` in their
   environment variables (see below):
   - **Vercel:** import the repo (or `npx vercel link`), add both variables, then
     `npx vercel --prod`. [`vercel.json`](vercel.json) sets the build command,
     output directory and SSR function route.
   - **Netlify:** import the repo (or `npx netlify init`), add both with
     `npx netlify env:set`, then `npx netlify deploy --prod`.
     [`netlify.toml`](netlify.toml) sets the build command, publish directory
     and Node version; `npm run build:netlify` exercises the Netlify build
     locally.
5. **Verify the live site:** open the home page, one
   `/locations/<slug>` page, and `/purge?secret=<PURGE_SECRET>` (must show
   **Google Sheet (langsung)** or **Google Sheet (live)** and the expected
   counts).
6. **Hand over** the site URL, Sheet link, private purge bookmark, and
   [`docs/sop-client.md`](docs/sop-client.md) (Indonesian) and
   [`docs/owner-guide.md`](docs/owner-guide.md) (English) to the owner.
   Generate `PURGE_SECRET` with `openssl rand -hex 24`. The Sheet is public to
   anyone with the link, so the refresh secret in the guide tab is visible to
   them; it only refreshes the site. Send the purge link privately.

### Environment variables

| Variable       | Required in prod | Purpose                                                                                        |
| -------------- | ---------------- | ---------------------------------------------------------------------------------------------- |
| `SHEET_ID`     | Yes              | Google Sheet ID; also baked at build time as the last-resort fallback                          |
| `PURGE_SECRET` | Yes              | Secret for `/purge`; generate with `openssl rand -hex 24`                                      |
| `CACHE_DIR`    | No               | Directory for the last-good copy (default: `.cache/`, `/tmp/kozy-cache` on Vercel and Netlify) |

## Commands

```bash
npm run dev                       # dev server on :3000, loads .env
npm run verify                    # full gate: check -> lint -> typecheck -> test -> builds -> route tree
npm run build                     # production build (Vercel)
npm run build:netlify             # production build with the Netlify adapter
npm run test                      # unit tests only
npm run snapshot                  # rewrite src/data/snapshot.json from the live Sheet
npm run check:sheet -- <link>     # validate a Sheet; falls back to SHEET_ID from .env
```

`npm run verify` runs the same steps as CI. Green locally means green in CI.

## Troubleshooting

| Symptom                                                  | Fix                                                                                                                                                            |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check:sheet` says "not shared or unreachable"           | Set the Sheet's General access to **Anyone with the link > Viewer**, and use the normal `/spreadsheets/d/<id>/edit` link.                                      |
| `/purge` says "Sheet unreachable" or "could not be read" | Same sharing check; open the Sheet once to be sure it is a Google Sheet (not an `.xlsx` file), then open `/purge` again.                                       |
| `check:sheet` says a tab is missing or renamed           | Tab names are case-sensitive: `config`, `lokasi`/`locations`, `kamar`/`rooms`, and (if used) `denah`/`floor_plan`, all lowercase.                              |
| `check:sheet` says a column is missing                   | Restore the exact header name in row 1; see [`docs/sheet-template.md`](docs/sheet-template.md).                                                                |
| `check:sheet` reports a row failure                      | Fix the listed field in that row; rows with an empty required cell are skipped by the site.                                                                    |
| `check:sheet` says duplicate slug                        | Give every location row a unique `slug` (lowercase, no spaces).                                                                                                |
| `check:sheet` says the rooms tab has no matching slug    | Set `location_slug` (`lokasi_slug`) to a `slug` from the locations tab.                                                                                        |
| `check:sheet` says `wa_default`/`whatsapp` is wrong      | Fill it in the `config` tab with the owner's number: digits with the country code, no `+`, not starting with `0`, and replace the placeholder `6280000000000`. |
| `/purge` says "Purge not switched on"                    | `PURGE_SECRET` is empty in `.env` or the host's environment variables; set it and redeploy.                                                                    |
| Edits take more than 2 minutes                           | Normal CDN window; open the purge bookmark for an instant refresh.                                                                                             |
| `check:sheet` notes that `denah`/`floor_plan` is missing | Optional tab; the room map still renders as a per-floor list.                                                                                                  |

## Stack

TanStack Start · Tailwind v4 · shadcn/ui · Zod · Vercel / Netlify

See [`AGENTS.md`](AGENTS.md) for the development contract and guardrail ladder.
See [`docs/setup-with-ai.md`](docs/setup-with-ai.md) (English) and
[`docs/panduan-ai.md`](docs/panduan-ai.md) (Indonesian) for the full guided
setup.
