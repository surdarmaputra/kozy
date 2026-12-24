# Set up Kozy with an AI agent

You are setting up a Kozy website for a kost (boarding house) owner who has no
coding background. Follow these steps in order, run the exact commands, and
check each **Verify** line before moving on. Never invent owner data.

Steps (or parts of steps) that only the owner can do are marked **ASK THE
OWNER**. Everything else you can do yourself. Speak to the owner in their
language and explain each human action in simple terms.

Work is finished only when the live site is verified in step 9 and handed over
in step 10.

## 1. Check the tools

```bash
git --version && node --version && python3 --version
```

**Verify:** git and Python 3 print a version, and Node prints `v22.x` or newer.
If a tool is missing or Node is older than 22, **ASK THE OWNER** to install it
before continuing.

## 2. Interview the owner

**ASK THE OWNER** for all of this in one batch, in their language:

- Kost name (brand), tagline, main WhatsApp number (format `628...`, no `+` and
  no spaces), office address.
- For each location: name, address, Google Maps link, facilities, photo links.
- For each room: room code, floor, size in m², type name, monthly price in
  rupiah, status (`kosong`, `dibooking`, or `terisi`).

Never invent data. Leave optional fields blank when the owner has no answer:
`gmaps_url`, `lat`, `lng`, `deskripsi`, `nomor_wa`, `foto_urls`, `catatan`, and
the entire `denah` tab.

**Verify:** every required field above has an owner-provided answer, and no
field contains a guessed value.

## 3. Get the code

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

**Verify:** `git remote get-url origin` points to the owner's new repository
(not `surdarmaputra/kozy`), and `npm ci` exits 0.

## 4. Build the Sheet file

Write `my-kost.json` in the repository root, in the same shape as
`src/data/snapshot.json`. Short example:

```json
{
  "config": [
    { "key": "brand", "value": "Kos Melati" },
    { "key": "tagline", "value": "Kamar kos nyaman di tengah kota" },
    { "key": "wa_default", "value": "6280000000000" },
    { "key": "alamat_kantor", "value": "Jl. Contoh No. 1" }
  ],
  "lokasi": [
    {
      "slug": "melati",
      "nama": "Kos Melati",
      "alamat": "Jl. Contoh No. 1",
      "gmaps_url": "",
      "lat": "",
      "lng": "",
      "deskripsi": "",
      "fasilitas": "Wi-Fi, Parkir motor",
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
      "status": "kosong",
      "fasilitas": "Kasur, Lemari",
      "foto_urls": "",
      "catatan": "",
      "aktif": "TRUE"
    }
  ],
  "denah": []
}
```

The `wa_default` value above is only a placeholder. Replace it with the
owner's number from step 2 (starts with `62`); `check:sheet` rejects
`6280000000000`.

Create the workbook in a virtualenv with `openpyxl`:

```bash
python3 -m venv "$HOME/.kozy-venv"
source "$HOME/.kozy-venv/bin/activate"
pip install openpyxl
python3 scripts/make-sheet-template.py --data my-kost.json --out my-kost.xlsx
```

The workbook contains the owner tabs `Mulai di sini` and `🔒 Ringkasan`, plus
the data tabs `config`, `lokasi`, `kamar`, and optional `denah`. The site reads
only the four data tabs; never rename them.

**Verify:**
`python3 -m json.tool my-kost.json > /dev/null && test -s my-kost.xlsx` exits 0.
On Windows, activate the venv with
`source "$HOME/.kozy-venv/Scripts/activate"` instead.

## 5. Upload and share the Sheet

**ASK THE OWNER** to:

1. Upload `my-kost.xlsx` to Google Drive.
2. Open it and choose **File > Save as Google Sheets** (if it opened as Excel).
3. Share it with **Share > General access > Anyone with the link > Viewer**.
4. Send you the Sheet link.

If you have Google Drive tools, you may upload and share it yourself, but only
after telling the owner clearly: "The Sheet will be readable by anyone who has
the link." Share as **Viewer**, never editor.

**Verify:** the owner replies with a link containing
`https://docs.google.com/spreadsheets/d/<id>/`; opening it in a private window
shows the Sheet without signing in.

## 6. Check the Sheet

```bash
npm run check:sheet -- "<sheet-link>"
```

The command prints one plain line per problem and exits 1 if anything is wrong.
Fix every reported problem in the Sheet (or in `my-kost.json` and regenerate the
workbook if the owner prefers), then run it again. A note that `denah` is
missing is fine, not an error.

**Verify:** the command exits 0 and prints
`Sheet OK: <n> lokasi, <n> kamar, <n> denah`. The counts must match the owner's
data from step 2.

## 7. Connect locally

`<SHEET_ID>` is the part of the Sheet link between `/d/` and the next `/`.

```bash
printf 'SHEET_ID=%s\nPURGE_SECRET=%s\n' '<SHEET_ID>' "$(openssl rand -hex 24)" > .env
npm run dev
```

Leave `npm run dev` running while you verify. The `/purge` page must show
`Google Sheet (langsung)`; it means the app is reading the owner's Sheet, not
the sample data.

**Verify** (in another terminal, with the dev server running):

```bash
curl -s "http://localhost:3000/purge?secret=$(grep '^PURGE_SECRET=' .env | cut -d= -f2-)" | grep -o "Google Sheet (langsung)"
```

It prints `Google Sheet (langsung)`. If not, stop and fix it before deploying.
Never commit `.env`.

## 8. Deploy

**ASK THE OWNER** which host they want, **Vercel** or **Netlify**. **ASK THE
OWNER** to complete the login command themselves (it opens a browser or sends a
sign-in email); never log in on their behalf.

### Vercel

```bash
npx vercel login
npx vercel link
grep '^SHEET_ID=' .env | cut -d= -f2- | npx vercel env add SHEET_ID --environment production,preview,development
grep '^PURGE_SECRET=' .env | cut -d= -f2- | npx vercel env add PURGE_SECRET --environment production,preview,development
npx vercel --prod
```

**Verify:** `npx vercel --prod` exits 0 and prints a production URL, and
`npx vercel env list --environment production` lists both `SHEET_ID` and
`PURGE_SECRET`.

### Netlify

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
`npx netlify env:list --context production` lists both variables.

## 9. Verify the live site

Replace `<live-url>`, `<slug>` (the first location's slug), and
`<PURGE_SECRET>`.

```bash
SITE_URL="https://<live-url>"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE_URL/"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE_URL/locations/<slug>"
curl -s "$SITE_URL/purge?secret=<PURGE_SECRET>" | grep -o "Google Sheet (langsung)"
```

**Verify:** both HTTP checks print `200`; the purge check prints
`Google Sheet (langsung)` and the page shows the expected location and room
counts from step 6. The home page contains the kost name, and the location
page contains the location name and at least one room code.

## 10. Hand over

Give the owner privately:

- The live site URL.
- The Google Sheet link.
- The purge bookmark: `https://<live-url>/purge?secret=<PURGE_SECRET>`.
- `docs/sop-client.md` (the Indonesian guide for daily updates).

The purge link contains a secret. Send it to the owner privately (direct
message or email), and never write it in the Sheet, because the Sheet is public
to anyone with the link. Never commit `.env`, `my-kost.json`, or `my-kost.xlsx`.

**Verify:** `git check-ignore .env my-kost.json my-kost.xlsx` lists all three
paths, `git status --short` shows no secrets or generated setup files, and the
handover message includes all four items above.

## Troubleshooting

| Symptom                                                  | Fix                                                                                                                        |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `check:sheet` says "not shared or unreachable"           | Set the Sheet's General access to **Anyone with the link > Viewer**, and use the normal `/spreadsheets/d/<id>/edit` link.  |
| `/purge` says "Sheet unreachable" or "could not be read" | Same sharing check; open the Sheet once to be sure it is a Google Sheet (not an `.xlsx` file), then open `/purge` again.   |
| `check:sheet` says a tab is missing or renamed           | Tab names are case-sensitive: `config`, `lokasi`, `kamar`, and (if used) `denah`, all lowercase.                           |
| `check:sheet` says a column is missing                   | Restore the exact header name in row 1; see [`sheet-template.md`](sheet-template.md).                                      |
| `check:sheet` reports a row failure                      | Fix the listed field in that row; rows with an empty required cell are skipped by the site.                                |
| `check:sheet` says duplicate slug                        | Give every `lokasi` row a unique `slug` (lowercase, no spaces).                                                            |
| `check:sheet` says `kamar` has no matching slug          | Set `kamar.lokasi_slug` to a `slug` from the `lokasi` tab.                                                                 |
| `check:sheet` says `wa_default` is wrong                 | Fill `wa_default` in the `config` tab with the owner's number starting `628`, and replace the placeholder `6280000000000`. |
| `/purge` says "Purge not switched on"                    | `PURGE_SECRET` is empty in `.env` or the host's environment variables; set it and redeploy.                                |
| Edits take more than 2 minutes                           | Normal CDN window; open the purge bookmark for an instant refresh.                                                         |
| `check:sheet` notes that `denah` is missing              | Optional tab; the room map still renders as a per-floor list.                                                              |
