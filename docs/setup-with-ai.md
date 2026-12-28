# Set up Kozy with any AI chat

This guide works with any AI chat, including free web chats with no tools that
cannot open links. You take a kost (boarding house) owner from nothing to a
live Kozy site connected to their Google Sheet.

## Rules for every step

1. Reply in the owner's language (Bahasa Indonesia or English).
2. Send one step per message. At the end of the message, wait for the owner to
   reply `done`. Do not continue until they do.
3. Never invent data. Ask the owner; if they have no answer, leave the optional
   field blank. The site hides whatever is blank.
4. Never translate the owner's words without asking first.
5. Explain every browser action in simple words.

Sample phrases you can use:

- "I will ask one thing at a time. When you finish, reply `done`."
- "Reply `2: ocean blue` to change item 2. You can change more than one."
- "I will change 2. Main colour from #123b2f to #1e40af. Apply it? Reply yes or
  no."
- "From now on you only need the Sheet."

If you cannot open a link: ask the owner to paste this guide text into the chat
or attach the guide file. Do not guess what a page says.

If the chat is running out of room: give the owner a short progress note to
paste into a new chat: the current step, the Sheet link (if any), the site
address (if any), and the choices already made. Never put the secret in that
note. Tell the owner to start a new chat with this guide and the note.

## Step 0. Check what you can do

Check your own abilities first and pick one route.

- **Route A** (you can run commands on a computer and read or write files):
  follow the Route A instructions. Ask the owner for permission before each
  login, publish, or share. Never log in as the owner; they complete each login
  themselves.
- **Route B** (chat only, no tools or commands): the owner clicks in the
  browser and you explain. Follow the Route B instructions. Never ask the owner
  to install anything or type commands.

If you have a connected tool for a step (Google Drive, GitHub, Netlify), you
may do that step yourself only after asking the owner and getting a clear yes.
For sharing, say clearly: "The Sheet will be readable by anyone who has the
link." Share as Viewer, never editor.

Tell the owner which route you are using, then continue to Step 1.

## Step 1. Interview the owner

Ask for all of this in one message, in the owner's language. Mark every item
after the first three as optional, and say: "Only the brand name, WhatsApp
number, and one location are required. Everything else is optional. The site
hides whatever is blank. I will not invent any data."

Required (minimum):

- Brand name: the kost name shown in the header and browser tab.
- Main WhatsApp number: digits with the country code, no `+` and no spaces, not starting with `0`; example `6281234567890` for Indonesia.
- One location: location name. Choose a short lowercase slug with no spaces for
  the page address (for example `melati` from "Kos Melati"), and ask the owner
  to confirm it.

Optional:

- Tagline (one short sentence), office address.
- For each location: full address, Google Maps link, latitude and longitude
  (only if the owner already has them), description (two or three sentences),
  shared facilities (comma-separated), location WhatsApp number (blank uses the
  main number), photo links (comma-separated, first photo is the main photo).
- For each room: room code, location slug, floor, size in m², type name,
  monthly price (number only), status (`available`, `booked`, or `occupied`;
  `kosong`, `dibooking`, and `terisi` are also accepted), room facilities
  (comma-separated), photo links, note (one sentence), active (`TRUE` unless
  the row should be hidden).
- Optional floor plan (`floor_plan` / `denah`): skip unless the owner asks.

Never fill a blank with a guess. Never translate the owner's text into the
other language without asking. If the owner wants both languages, ask for the
other language for each text.

**Verify:** every required field has an owner-provided answer, and no field
contains a guessed value.

## Step 2. Choose the look and text

After the interview, and any time later, show exactly this list, one item per
line, in this format:

```text
1. Brand name: <current value>
2. Main colour: <current value>
3. Accent colour: <current value>
4. Main headline: <current value>
5. Tagline: <current value>
6. Rooms heading: <current value>
7. Availability heading: <current value>
8. Contact heading: <current value>
9. Contact text: <current value>
10. Main language: <current value>
11. Currency: <current value>
```

Use the defaults below for the current value when the owner has not set one.
The text defaults come from `src/lib/i18n/*.ts`, the colours from
`src/styles.css`, and the language and currency defaults from the Sheet
template (`scripts/make-sheet-template.py`).

| #   | Item                 | Config key (`config` tab, English / Indonesian) | Default (English / Indonesian)                                                                                                                                                                                                                                                   |
| --- | -------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Brand name           | `brand` / `brand`                               | the owner's answer from Step 1 (required, no default)                                                                                                                                                                                                                            |
| 2   | Main colour          | `main_color` / `warna_utama`                    | `#123b2f`                                                                                                                                                                                                                                                                        |
| 3   | Accent colour        | `accent_color` / `warna_aksen`                  | `#ffd873`                                                                                                                                                                                                                                                                        |
| 4   | Main headline        | `headline` / `judul_utama`                      | English: `A boarding house that feels like home`; Indonesian: `Kamar kos yang rasanya seperti pulang`                                                                                                                                                                            |
| 5   | Tagline              | `tagline` / `tagline`                           | blank (no default)                                                                                                                                                                                                                                                               |
| 6   | Rooms heading        | `rooms_heading` / `judul_kamar`                 | English: `Pick your room`; Indonesian: `Pilih kamarmu`                                                                                                                                                                                                                           |
| 7   | Availability heading | `availability_heading` / `judul_ketersediaan`   | blank means automatic: English `The lamps are on, rooms are available`, `No rooms are available yet`, or `All rooms are full right now`; Indonesian `Lampu menyala, kamarnya tersedia`, `Semua kamar belum tersedia`, or `Semua kamar sedang terisi`                             |
| 8   | Contact heading      | `contact_heading` / `judul_kontak`              | English: `Have a question?`; Indonesian: `Ada yang mau ditanyakan?`                                                                                                                                                                                                              |
| 9   | Contact text         | `contact_text` / `teks_kontak`                  | English: `Pricing, minimum stay, guest rules, or anything else not on this page. Send us a message and we will reply during working hours.`; Indonesian: `Harga, minimum sewa, aturan tamu, atau apa pun yang belum ada di halaman ini. Kirim pesan, kami balas pada jam kerja.` |
| 10  | Main language        | `main_language` / `bahasa`                      | English Sheet: `en`; Indonesian Sheet: `id`; the site falls back to `id` when blank                                                                                                                                                                                              |
| 11  | Currency             | `currency` / `mata_uang`                        | English Sheet: `USD`; Indonesian Sheet: `IDR`; the site falls back to `IDR` when blank or invalid; use a 3-letter ISO code such as `IDR` or `USD`                                                                                                                                |

Other facts to tell the owner:

- The logo is the first letter of the brand name.
- The main colour is used on dark surfaces, buttons and room tiles. The accent
  colour is the lamp yellow used on the hero and available rooms.
- A colour that is too light or too dark is adjusted automatically by the site
  so text stays readable. Keep the colour the owner chose in the Sheet.
- Applying a change means editing rows in the `config` tab. No code change is
  needed. Put the key in column A and the value in column B. Blank values use
  the default.
- Items 10 and 11 accept only `id` or `en`, and a 3-letter ISO 4217 currency
  code such as `IDR` or `USD`.

The owner replies with one or more changes in this format:

```text
2: ocean blue
4: A calm place near campus
```

- Turn colour names into `#rrggbb` (for example `ocean blue` becomes a hex
  colour).
- Show old → new for every change, and ask for a yes BEFORE applying:

  ```text
  2. Main colour: #123b2f → #1e40af. Apply? Reply yes or no.
  ```

- Apply only after the owner replies yes. If the owner says no, keep the old
  value.
- If the Sheet does not exist yet, keep the choices and include them in the
  `config` rows in Step 3. If the Sheet already exists, update the matching
  `config` row. Ask for `done` after the owner confirms.

**Verify:** all 11 items were shown in the exact format, each change showed old
→ new, the owner said yes before applying, and the change lives in `config`
rows in the Sheet.

## Step 3. Make the Sheet

### Route A

Write `my-kost.json` in the repository root, in the same shape as
`src/data/snapshot.json`, including the chosen look and text as `config` rows.
Short example:

```json
{
  "config": [
    { "key": "brand", "value": "Cozy Melati" },
    { "key": "tagline", "value": "Comfortable boarding house in the city" },
    { "key": "wa_default", "value": "6281234567890" },
    { "key": "alamat_kantor", "value": "Jl. Contoh No. 1" },
    { "key": "bahasa", "value": "en" },
    { "key": "mata_uang", "value": "USD" }
  ],
  "lokasi": [
    {
      "slug": "melati",
      "nama": "Cozy Melati",
      "alamat": "Jl. Contoh No. 1",
      "gmaps_url": "",
      "lat": "",
      "lng": "",
      "deskripsi": "A quiet boarding house near campus.",
      "fasilitas": "Wi-Fi, Motorbike parking",
      "nomor_wa": "",
      "foto_urls": "",
      "aktif": "TRUE"
    }
  ],
  "kamar": [
    {
      "kode": "A1",
      "lokasi_slug": "melati",
      "lantai": "1",
      "luas_m2": "12",
      "tipe": "Standard",
      "harga_bulanan": "1500000",
      "status": "available",
      "fasilitas": "AC, Bed",
      "foto_urls": "",
      "catatan": "",
      "aktif": "TRUE"
    }
  ],
  "denah": []
}
```

The `wa_default` above is only an example. Replace it with the owner's number
from Step 1 (digits with the country code); `check:sheet` rejects `6280000000000`.
Status values `available`, `booked`, `occupied`, `kosong`, `dibooking`, and
`terisi` are accepted. Leave optional fields blank when the owner has no
answer.

Create the workbook with `openpyxl`:

```bash
python3 -m venv "$HOME/.kozy-venv"
source "$HOME/.kozy-venv/bin/activate"
pip install openpyxl
python3 scripts/make-sheet-template.py --lang en --data my-kost.json --out my-kost.xlsx
```

On Windows, activate the virtualenv with
`source "$HOME/.kozy-venv/Scripts/activate"` instead.

**ASK THE OWNER** to upload `my-kost.xlsx` to Google Drive, open it, and choose
**File > Save as Google Sheets**. If you have Google Drive tools, you may
upload it yourself after the owner agrees. Ask the owner to send you the Sheet
link.

**Verify:** `python3 -m json.tool my-kost.json > /dev/null && test -s my-kost.xlsx`
exits 0, and the owner sent a link containing
`https://docs.google.com/spreadsheets/d/<id>/`.

### Route B

1. Download the template:
   [kozy-sheet-template-en.xlsx](https://raw.githubusercontent.com/surdarmaputra/kozy/main/docs/kozy-sheet-template-en.xlsx).
2. Upload the file to Google Drive and open it, then choose **File > Save as
   Google Sheets**.
3. For each data tab, delete the sample rows from row 2 down, click cell `A2`,
   and paste the rows you send. Send one code block per tab, with columns
   separated by tabs, in the exact column order of the template. Do not include
   the header row. Leave blank cells as empty columns.
4. Leave the optional `floor_plan` tab empty if the owner does not want a floor
   plan.

Template column order for the English Sheet (row 1 is already correct; do not
replace it):

- `config`: `key`, `value`
- `locations`: `slug`, `name`, `address (optional)`, `gmaps_url (optional)`,
  `lat (optional)`, `lng (optional)`, `description (optional)`,
  `facilities (optional)`, `whatsapp (optional)`, `photo_urls (optional)`,
  `active`, `description_id (optional)`, `facilities_id (optional)`
- `rooms`: `code`, `location_slug`, `floor (optional)`, `size_m2 (optional)`,
  `type (optional)`, `monthly_price (optional)`, `status`,
  `facilities (optional)`, `photo_urls (optional)`, `notes (optional)`,
  `active`, `type_id (optional)`, `facilities_id (optional)`,
  `notes_id (optional)`
- `floor_plan`: `location_slug`, `floor`, `row`, `cells`,
  `direction (optional)`

Example pasted rows, with real tabs between columns:

`config` (one key and value per row, in this order):

```text
brand	Cozy Melati
tagline	Comfortable boarding house in the city
whatsapp	6281234567890
office_address	Jl. Contoh No. 1
main_language	en
currency	USD
main_color	#123b2f
accent_color	#ffd873
headline	A boarding house that feels like home
rooms_heading	Pick your room
availability_heading	The lamps are on, rooms are available
contact_heading	Have a question?
contact_text	Pricing, minimum stay, guest rules, or anything else not on this page. Send us a message and we will reply during working hours.
tagline_id	Kamar kos nyaman di tengah kota
```

`locations` (one row per location, columns in exact order):

```text
melati	Cozy Melati	Jl. Contoh No. 1	https://maps.google.com/?q=-7.9,110.4	-7.9	110.4	Cozy boarding house near campus.	Wi-Fi, Motorbike parking	6281234567890	https://example.com/foto.jpg	TRUE	Kos nyaman dekat kampus.	Wi-Fi, Parkir motor
```

`rooms` (one row per room, columns in exact order):

```text
A1	melati	1	12	Standard	1500000	available	AC, Bed	https://example.com/kamar.jpg	Corner room	TRUE	Standard	AC, Kasur	Kamar pojok
```

`floor_plan` (optional; one row per visual row, columns in exact order):

```text
melati	1	1	A1, A2, hallway, A3	north
```

Leave `floor_plan` blank if unused. Status values are `available`, `booked`,
`occupied` (or `kosong`, `dibooking`, `terisi`). Leave optional cells empty.
Never invent rows the owner did not provide.

**Verify:** the owner has a Google Sheet with a tab for `config`, `locations`,
and `rooms`, all rows are filled from the owner's answers, optional `floor_plan`
is left blank or filled, and the owner confirms with `done`.

## Step 4. Share the Sheet

For both routes, the Sheet must be readable without signing in:

1. Open the Sheet and click **Share**.
2. Set **General access** to **Anyone with the link**.
3. Set the role to **Viewer** (never Editor).
4. Copy the Sheet link and keep it for Step 8.

**ASK THE OWNER** to do this in the browser. If you have a Google Drive tool,
you may do it yourself only after telling the owner: "The Sheet will be
readable by anyone who has the link", and only after the owner agrees.

Official Google help: [Share and manage access to files and folders in Google
Drive](https://support.google.com/drive/answer/2494822).

**Verify:** opening the Sheet link in a private window shows the Sheet without
signing in. The link contains
`https://docs.google.com/spreadsheets/d/<id>/`.

## Step 5. Check the Sheet

### Route A

Run the checker, fix every reported problem in the Sheet or in `my-kost.json`
(regenerate the workbook if needed), then run it again:

```bash
npm run check:sheet -- "<sheet-link>"
```

**Verify:** the command exits 0 and prints
`Sheet OK: <n> lokasi, <n> kamar, <n> denah`. A note that `denah` is missing is
fine.

### Route B

Do not check here. Continue to Step 6; the refresh page in Step 9 runs the same
checks and lists problems in plain language.

## Step 6. Put the site on GitHub

### Route A

With GitHub CLI:

```bash
gh repo create <name> --private --template surdarmaputra/kozy --clone
cd <name>
npm ci
```

If `gh` is missing, **ASK THE OWNER** to create an empty private GitHub
repository (no README, no `.gitignore`) and give you its URL, then:

```bash
git clone https://github.com/surdarmaputra/kozy.git <name>
cd <name>
git remote set-url origin <new-private-repo-url>
git push -u origin main
npm ci
```

**ASK THE OWNER** before pushing or publishing. Never log in as the owner.

**Verify:** `git remote get-url origin` points to the owner's new repository
(not `surdarmaputra/kozy`), and `npm ci` exits 0.

### Route B

The owner needs a GitHub account. This is free and takes a few minutes:

1. Go to GitHub and click **Sign up**.
2. Enter an email, password, and username, then verify the email.
3. Choose the free plan.
4. Send me the username (never the password).

Official guide: [Creating an account on GitHub](https://docs.github.com/en/account-and-profile/how-tos/account-management/creating-an-account-on-github).

The Deploy link in Step 8 copies Kozy into the owner's own GitHub account, so
the owner does not need to create a repository here.

**Verify:** the owner can sign in to GitHub and confirms with `done`.

## Step 7. Create the hosting account and secret

### Route A

Ask the owner which host they want: **Netlify** (recommended) or **Vercel**.
`<SHEET_ID>` is the part of the Sheet link between `/d/` and the next `/`.
Create `.env` and start the local server:

```bash
printf 'SHEET_ID=%s\nPURGE_SECRET=%s\n' '<SHEET_ID>' "$(openssl rand -hex 24)" > .env
npm run dev
```

Leave `npm run dev` running while you check. In another terminal:

```bash
curl -s "http://localhost:3000/purge?secret=$(grep '^PURGE_SECRET=' .env | cut -d= -f2-)" | grep -o "Google Sheet (live)"
```

**Verify:** it prints `Google Sheet (live)`. If the main language is Indonesian,
the page says `Google Sheet (langsung)` instead; either label is correct when
it matches the Sheet language. Never commit `.env`.

### Route B

Create a Netlify account with GitHub. It is free and takes a few minutes:

1. Open [app.netlify.com/signup](https://app.netlify.com/signup) and choose
   **Sign up with GitHub**.
2. Click **Authorize** so Netlify can see the GitHub account.
3. Choose the free plan; no payment is needed.
4. Tell me when it is done.

Official guide: [Deploy from your repository](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

Next, make the refresh secret. Make a random secret of at least 32 characters
using letters and digits only. Do not use a password you already have, and do
not put it in a public link or in this guide. Keep it private; we will use it
in Step 8 and Step 10.

**Verify:** the owner confirms the Netlify account is connected to GitHub, and
the secret is at least 32 letters and digits.

## Step 8. Deploy the site

Hosting advice for the owner:

- **Netlify is recommended for free hosting.** Netlify Free includes 300
  credits a month. Each publish uses 15 credits, and traffic uses credits too.
  If the credits run out, the site pauses until next month. Editing the Sheet
  needs no publish, so normal daily use costs no publish credits.
- **Vercel's free plan is limited to personal or non-commercial use** in
  Vercel's terms. A kost business needs a paid Vercel plan.
- Tell the owner to check the current terms on each host's website before
  choosing. Both hosts below copy the repository into the owner's own GitHub
  account; neither changes `surdarmaputra/kozy`. Never put the secret in a
  link.

### Route A

**ASK THE OWNER** to complete the login command themselves; it opens a browser
or sends a sign-in email. Never log in on their behalf. **ASK THE OWNER**
before publishing.

#### Vercel

```bash
npx vercel login
npx vercel link
grep '^SHEET_ID=' .env | cut -d= -f2- | npx vercel env add SHEET_ID --environment production,preview,development
grep '^PURGE_SECRET=' .env | cut -d= -f2- | npx vercel env add PURGE_SECRET --environment production,preview,development
npx vercel --prod
```

**Verify:** `npx vercel --prod` exits 0 and prints a production URL, and
`npx vercel env list --environment production` lists both `SHEET_ID` and
`PURGE_SECRET`. Official guide:
[Getting started with Vercel](https://vercel.com/docs/getting-started-with-vercel).

#### Netlify

```bash
npx netlify login
npx netlify init --skip-agent-setup
npx netlify env:set SHEET_ID "$(grep '^SHEET_ID=' .env | cut -d= -f2-)"
npx netlify env:set PURGE_SECRET "$(grep '^PURGE_SECRET=' .env | cut -d= -f2-)"
npx netlify deploy --prod
```

Current Netlify CLI builds automatically before deploying (`--no-build` skips
the build); older versions need `--build` on the deploy command. During
`netlify init`, choose the repository and `main` branch so future pushes deploy
automatically. If your CLI does not recognise `--skip-agent-setup`, run
`npx netlify init` plainly.

**Verify:** `npx netlify deploy --prod` exits 0 and prints the live URL, and
`npx netlify env:list --context production` lists both variables. Official
guide:
[Deploy from your repository](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

### Route B

`<SHEET_ID>` is the part of the Sheet link between `/d/` and the next `/`.

**Netlify (recommended):**

1. Open the [Deploy to Netlify link](https://app.netlify.com/start/deploy?repository=https://github.com/surdarmaputra/kozy)
   and sign in with GitHub.
2. Authorize Netlify and choose a repository name for your own copy.
3. Fill `SHEET_ID` and `PURGE_SECRET` with your real values (ignore the
   placeholder labels).
4. Click **Deploy site**, wait for it to finish, and copy the site address.
5. Official guide: [Deploy from your repository](https://docs.netlify.com/start/quickstarts/deploy-from-repository/).

**Vercel (paid plan needed for a kost business):**

1. Open the [Deploy to Vercel link](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsurdarmaputra%2Fkozy&env=SHEET_ID,PURGE_SECRET&envDescription=SHEET_ID%20is%20the%20Sheet%20id%20between%20/d/%20and%20/edit%3B%20PURGE_SECRET%20is%20the%2032%2B%20character%20letters-and-digits%20secret)
   and sign in with GitHub.
2. Choose a repository name for your own copy.
3. Fill `SHEET_ID` and `PURGE_SECRET` when asked, then click **Deploy**.
4. Wait for it to finish and copy the site address.
5. Official guide:
   [Getting started with Vercel](https://vercel.com/docs/getting-started-with-vercel).

**Verify:** the deployment finished, the owner has a site address starting with
`https://`, and both `SHEET_ID` and `PURGE_SECRET` are set in the host's
environment variables.

## Step 9. Check the live site

### Route A

Replace `<live-url>`, `<slug>` (the first location's slug), and
`<PURGE_SECRET>`.

```bash
SITE_URL="https://<live-url>"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE_URL/"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE_URL/locations/<slug>"
curl -s "$SITE_URL/purge?secret=<PURGE_SECRET>" | grep -o "Google Sheet (live)"
```

**Verify:** both HTTP checks print `200`; the purge check prints
`Google Sheet (live)` (or `Google Sheet (langsung)` when the main language is
Indonesian) and the page shows the expected location and room counts from the
Sheet. The home page contains the kost name, and the location page contains the
location name. If rooms were provided, the location page contains at least one
room code.

### Route B

Give the owner this private link to open in the browser:
`https://<site>/purge?secret=<PURGE_SECRET>`. Ask them to click **Copy result**
and paste the page text back to you.

Check the pasted text:

- **Data source** must say `Google Sheet (live)` (or `Google Sheet (langsung)`
  when the main language is Indonesian). If it says `Sample data, SHEET_ID is
not set`, fix `SHEET_ID` in Step 8. If it says `Saved copy, Sheet
unreachable`, check sharing in Step 4.
- **Read** counts must match the owner's locations and rooms.
- If **Problems in the Sheet** lists anything, fix each item together with the
  owner in the Sheet (or redo the affected pasted rows), then open the same
  purge link again.

Also open the home page and one location page: the kost name and location name
must appear, and rooms must appear when the owner added them.

**Verify:** the purge text says `Google Sheet (live)` (or
`Google Sheet (langsung)`), the counts match, and there are no problems. If
there are problems, all are fixed and the page shows `No problems found in the
Sheet` (or `Tidak ada masalah di Sheet`).

## Step 10. Test a change and hand over

### Route A

1. Fill the two refresh cells in the Sheet guide tab (`Start here` / `Mulai di
sini`), under **Refresh website** / **Perbarui website**: replace the
   website address placeholder (`https://namawebsite.com`) with the live site
   address, and replace `CHANGE_ME` / `GANTI_INI` with the secret. The cell
   above becomes a clickable Refresh website link once both are filled. The
   Sheet is public to anyone with the link, so this secret is visible to them;
   it only refreshes the website, never reuse it for anything else.
2. If the owner has at least one room, test a change: change one room's status
   in the `rooms` / `kamar` tab, open the Refresh website link (or wait 1-2
   minutes), reload the site, and see the room change. Set the status back to
   the true value afterward.
3. Finish with: "From now on you only need the Sheet."
4. Hand over privately: the live site URL, the Sheet link, the purge bookmark
   (`https://<site>/purge?secret=<PURGE_SECRET>`), and the owner guide
   [`owner-guide.md`](owner-guide.md). Send the purge link privately (direct
   message or email). Never post it in a public place.

**Verify:** `git check-ignore .env my-kost.json my-kost.xlsx` lists all three
paths, `git status --short` shows no secrets or generated setup files, and the
handover message includes all four items above.

### Route B

1. Fill the two refresh cells in the Sheet guide tab (`Start here` / `Mulai di
sini`), under **Refresh website** / **Perbarui website**: replace the
   website address placeholder (`https://namawebsite.com`) with the live site
   address, and replace `CHANGE_ME` / `GANTI_INI` with the secret. The cell
   above becomes a clickable Refresh website link once both are filled. The
   Sheet is public to anyone with the link, so this secret is visible to them;
   it only refreshes the website, never reuse it for anything else.
2. If the owner has at least one room, test a change: change one room's status
   in the `rooms` / `kamar` tab, open the Refresh website link (or wait 1-2
   minutes), reload the site, and see the room change. Set the status back to
   the true value afterward.
3. Finish with: "From now on you only need the Sheet."
4. Hand over privately: the live site URL, the Sheet link, the purge bookmark
   (`https://<site>/purge?secret=<PURGE_SECRET>`), and the owner guide
   [`owner-guide.md`](owner-guide.md). Send the purge link privately (direct
   message or email). Never post it in a public place.

**Verify:** the owner saw the room change after refreshing, the Sheet has the
refresh cells filled, and the handover includes all four items above.

## Troubleshooting

| Symptom                                                    | Fix                                                                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `check:sheet` says "not shared or unreachable"             | Set the Sheet's General access to **Anyone with the link > Viewer**, and use the normal `/spreadsheets/d/<id>/edit` link.                                    |
| `/purge` says "Sheet unreachable" or "could not be read"   | Same sharing check; open the Sheet once to be sure it is a Google Sheet (not an `.xlsx` file), then open `/purge` again.                                     |
| `check:sheet` says a tab is missing or renamed             | Tab names are case-sensitive: `config`, `locations`, `rooms`, and (if used) `floor_plan`. The Indonesian names `lokasi`, `kamar`, `denah` are also accepted. |
| `check:sheet` says a column is missing                     | Restore the exact header name in row 1; see [`sheet-template.md`](sheet-template.md).                                                                        |
| `check:sheet` reports a row failure                        | Fix the listed field in that row; rows with an empty required cell are skipped by the site.                                                                  |
| `check:sheet` says duplicate slug                          | Give every location row a unique `slug` (lowercase, no spaces).                                                                                              |
| `check:sheet` says the rooms tab has no matching slug      | Set `location_slug` to a `slug` from the locations tab.                                                                                                      |
| `check:sheet` says `wa_default` / `whatsapp` is wrong      | Fill it with the owner's number: digits with the country code, no `+`, not starting with `0`, and replace the placeholder `6280000000000`.                   |
| `/purge` says "Purge not switched on"                      | `PURGE_SECRET` is empty in the host's environment variables; set it and redeploy.                                                                            |
| Edits take more than 2 minutes                             | Normal CDN window; open the purge bookmark or Refresh website link for an instant refresh.                                                                   |
| `check:sheet` notes that `denah` / `floor_plan` is missing | Optional tab; the room map still renders as a per-floor list.                                                                                                |
| Netlify says credits ran out and the site is paused        | Netlify Free pauses until next month when credits run out; check the current plan or wait.                                                                   |
