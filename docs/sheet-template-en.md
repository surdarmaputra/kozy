# Google Sheet structure

One spreadsheet with six tabs, in order:

1. `Start here`: a short guide for the owner, how to refresh the website, and the colour key. Not read by the website.
2. `🔒 Summary`: read only, filled automatically by formulas. Not read by the website.
3. `config`: website settings. Required.
4. `locations`: the list of locations. Required, at least one active row.
5. `rooms`: the list of rooms. Optional.
6. `floor_plan`: floor drawings. Optional.

The only things required for the website to show up are `config` and one row in `locations`. Rooms, prices, sizes, floors, photos, and the floor plan may be blank; the website hides sections that are blank.

Tab colours in the template: `Start here` yellow, `🔒 Summary` dark green, and the data tabs green.

This document describes the English template,
[`docs/kozy-sheet-template-en.xlsx`](kozy-sheet-template-en.xlsx). The Indonesian template is at
[`docs/kozy-sheet-template.xlsx`](kozy-sheet-template.xlsx) and is described in
[`sheet-template.md`](sheet-template.md). English tab, column, key, and value names are accepted as aliases, while the Indonesian names are the canonical names used by the code. Do not rename tabs or row 1 column headers. Row 1 of every data tab is the header.

## Cell colours and column notes

| Colour               | Meaning                                                      |
| -------------------- | ------------------------------------------------------------ |
| Dark green `1F4D3A`  | Required column name in row 1                                |
| Light green `3F9B4F` | Optional column name in row 1, ending in `(optional)`        |
| Cream `FCF3E0`       | Editable cell                                                |
| Pale green `F3F7F1`  | Read-only cell, filled automatically in the `🔒 Summary` tab |
| Grey                 | Locked cell, do not change (`key` in the `config` tab)       |

Every column in the data tabs has a cell note with `Required` or `Optional`, the value type, and an example. Hover over a column name to read its note. The `(optional)` marker in a header may stay or be removed; the Sheet reader ignores it.

The data tabs (`config`, `locations`, `rooms`, `floor_plan`) contain no formulas. Formulas exist only in the `🔒 Summary` tab.

## Ready-made templates

Templates are at [`docs/kozy-sheet-template.xlsx`](kozy-sheet-template.xlsx) (Indonesian, filled with sample data) and [`docs/kozy-sheet-template-en.xlsx`](kozy-sheet-template-en.xlsx) (English). Upload the `.xlsx` file to Google Drive, open it with Google Sheets, then fill in the data.

To build a template with another kost's data:

```sh
python3 scripts/make-sheet-template.py --lang id --data path/data.json --out path/hasil.xlsx
python3 scripts/make-sheet-template.py --lang en --data path/data-en.json --out path/hasil-en.xlsx
```

Without arguments, the script builds the Indonesian template from `src/data/snapshot.json`. `--lang en` uses `scripts/sample-en.json`. The `denah` key in the JSON may be left out. After saving, the script reads the file back and fails if a data tab header or row differs from the input.

## The `Start here` tab

A short guide for the owner: how it works, what may and may not be changed, the colour key, two cream cells for the `Refresh website` link, and what to do when something looks wrong. The full owner guide is in [`owner-guide.md`](owner-guide.md) and in Indonesian in [`sop-client.md`](sop-client.md).

The two cream cells in the `🔄 Refresh website` section hold the website address (example `https://namawebsite.com`) and the `PURGE_SECRET` from the developer (placeholder `CHANGE_ME`). Once both are filled, the `HYPERLINK` formula in the pale green cell below builds a `/purge?secret=...` link labelled `Refresh website`. If either cell is blank or still a placeholder, that cell reads `Fill in the two cream cells first`.

## The `🔒 Summary` tab

Read only and filled automatically by formulas:

- Total active rooms and the number of rooms with status `available`, `booked`, `occupied`.
- One row per location (from `locations!A2:A21`, up to 20 locations): name, the three status counts, and the lowest price among `available` rooms for that location. It shows `-` when a location has no `available` room.

The formulas count rooms whose `active` cell is not `FALSE` and read up to 400 room rows. Do not type over the formulas.

## The `config` tab

Two columns: `key` (locked, required) and `value` (cream, required for each key type). Only the `value` column may be changed. The key rows in the template:

| key                               | Required? | Value and meaning                                                                                                                                                                                |
| --------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `brand`                           | Required  | Text. The name shown in the header, browser tab title, footer, and copyright.                                                                                                                    |
| `tagline (optional)`              | Optional  | Text. One sentence under the home page headline. Blank uses the default page description.                                                                                                        |
| `whatsapp`                        | Required  | Main WhatsApp number: digits only, starting with the country code, no `+`, no spaces, 8 to 15 digits, not starting with `0`. Example `6281234567890`. Replace placeholder `6280000000000`.       |
| `office_address (optional)`       | Optional  | Text. The address shown in the footer.                                                                                                                                                           |
| `main_language (optional)`        | Optional  | `id` or `en` (also accepts `indonesia` or `english`). Main website language and the language of the unprefixed address. Blank or any other value is treated as `id`. The template contains `en`. |
| `currency (optional)`             | Optional  | A 3-letter ISO 4217 currency code, example `IDR` or `USD`. Changes price formatting, not the numbers. Blank or invalid is treated as `IDR`. The template contains `USD`.                         |
| `main_color (optional)`           | Optional  | Main colour as `#rrggbb`, example `#123b2f`. Blank uses the default colour.                                                                                                                      |
| `accent_color (optional)`         | Optional  | Accent colour as `#rrggbb`, example `#ffd873`. Blank uses the default colour.                                                                                                                    |
| `headline (optional)`             | Optional  | Text. Home page main headline. Blank uses the default headline for the page language (`A boarding house that feels like home` / `Kamar kos yang rasanya seperti pulang`).                        |
| `rooms_heading (optional)`        | Optional  | Text. Room list section heading. Blank uses `Pick your room` / `Pilih kamarmu`.                                                                                                                  |
| `availability_heading (optional)` | Optional  | Text. House window section heading. Blank chooses the heading automatically from room statuses.                                                                                                  |
| `contact_heading (optional)`      | Optional  | Text. Contact section heading. Blank uses `Have a question?` / `Ada yang mau ditanyakan?`.                                                                                                       |
| `contact_text (optional)`         | Optional  | Text. Contact section sentence. Blank uses the default sentence.                                                                                                                                 |
| `tagline_id (optional)`           | Optional  | Indonesian text for `tagline`. Blank means the Indonesian page uses `tagline`.                                                                                                                   |

Invalid values are reported on the `Refresh website` page:

- `whatsapp` missing, empty, still the placeholder `6280000000000`, starting with `0`, or not 8 to 15 digits long.
- `main_language` is not `id`, `indonesia`, `en`, or `english`.
- `currency` is not a known ISO 4217 code.
- `main_color` or `accent_color` is not `#rrggbb`.

For second-language text, the template only provides the `tagline_id (optional)` row. The website also accepts extra rows using the `headline`, `rooms_heading`, `availability_heading`, `contact_heading`, or `contact_text` key plus the `_id` suffix (or the `_en` suffix on the Indonesian template) when you add them yourself.

## Number and text format

Google Sheets exports displayed text, not raw values. Therefore:

- `monthly_price`, `floor`, `size_m2`, and `row` use number format `0`: no thousands separators, no currency, and no units.
- `lat` and `lng` use number format `0.0000##` with a dot decimal point.
- Other columns, including `value` in `config`, `code`, `whatsapp`, and `active`, use text format `@`.

Do not type units such as `Rp` or `m2` in number columns.

## The `locations` tab

At least one row with `slug`, `name`, and `active` = `TRUE`. One row per location.

| Column                      | Required? | Content and accepted values                                                                                                     | Example                                                    |
| --------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `slug`                      | Required  | Page address, lowercase with no spaces, unique. It must not repeat another row.                                                 | `canggu`                                                   |
| `name`                      | Required  | Location name shown on the website.                                                                                             | `Kozy Canggu`                                              |
| `address (optional)`        | Optional  | Full location address. Blank hides the address.                                                                                 | `Jl. Pantai Berawa No. 88, Tibubeneng, Kuta Utara, Badung` |
| `gmaps_url (optional)`      | Optional  | Google Maps link for the directions button.                                                                                     | `https://maps.google.com/?q=-8.6478,115.1385`              |
| `lat (optional)`            | Optional  | Map latitude, number with a dot decimal point. Blank or 0 hides the map unless `gmaps_url` is filled.                           | `-8.6478`                                                  |
| `lng (optional)`            | Optional  | Map longitude, number with a dot decimal point.                                                                                 | `115.1385`                                                 |
| `description (optional)`    | Optional  | Two to three sentences about the location. Blank hides the description section.                                                 | `A ten-minute walk to Pantai Berawa.`                      |
| `facilities (optional)`     | Optional  | Shared facilities, separated by commas. Blank hides the facilities section.                                                     | `Wi-Fi, Shared kitchen, Motorbike parking`                 |
| `whatsapp (optional)`       | Optional  | WhatsApp number for this location only, digits with country code, no `+` or spaces. Blank uses the main `whatsapp` in `config`. | `6281234567890`                                            |
| `photo_urls (optional)`     | Optional  | Photo links separated by commas. The first photo is the location's main photo.                                                  | `https://drive.google.com/...`                             |
| `active`                    | Required  | `TRUE` to show, `FALSE` to hide without deleting the row. A blank cell is treated as `FALSE`.                                   | `TRUE`                                                     |
| `description_id (optional)` | Optional  | Indonesian description. Blank uses `description`.                                                                               |                                                            |
| `facilities_id (optional)`  | Optional  | Indonesian facilities, separated by commas. Blank uses `facilities`.                                                            |                                                            |

`name` and `slug` are not translated. A location with `active` = `FALSE` does not show on the home page, footer, or navigation.

## The `rooms` tab

One row per physical room. This tab is optional. If the `rooms` tab is missing or empty, the website hides the room sections and the location page still shows photos, description, facilities, and the map.

| Column                     | Required? | Content and accepted values                                                                                                                                      | Example                        |
| -------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `code`                     | Required  | Room code, shown on the floor plan. Best kept unique within one location and identical to the token in the `floor_plan` tab.                                     | `A1`                           |
| `location_slug`            | Required  | Must match a `slug` in the `locations` tab exactly.                                                                                                              | `canggu`                       |
| `floor (optional)`         | Optional  | Floor number, whole number. Groups rooms by floor on the home page and floor plan.                                                                               | `1`                            |
| `size_m2 (optional)`       | Optional  | Room size in square metres, number only. Blank or 0 hides the size.                                                                                              | `12`                           |
| `type (optional)`          | Optional  | Free text type name, pick from the dropdown or type it. Write it exactly the same for rooms of the same type. Blank is treated as `Standard`.                    | `Standard`                     |
| `monthly_price (optional)` | Optional  | Monthly rent, number only without a currency symbol or thousands separators. Blank or 0 shows `Ask us` and hides the starting price.                             | `80`                           |
| `status`                   | Required  | One of `available`, `booked`, or `occupied`. The Indonesian values `kosong`, `dibooking`, `terisi` are also accepted. Blank or unknown is treated as `occupied`. | `available`                    |
| `facilities (optional)`    | Optional  | Room facilities, separated by commas. A type card only shows facilities every room of that type has.                                                             | `AC, 160x200 bed`              |
| `photo_urls (optional)`    | Optional  | Photo links separated by commas. The first photo is the room's main photo and the candidate type photo.                                                          | `https://drive.google.com/...` |
| `notes (optional)`         | Optional  | One sentence, may be blank. Shown when a room is tapped, and the room gets a note icon on the floor plan.                                                        | `Held until 18 September`      |
| `active`                   | Required  | `TRUE` to show, `FALSE` to hide without deleting the row. A blank cell is treated as `FALSE`.                                                                    | `TRUE`                         |
| `type_id (optional)`       | Optional  | Indonesian type name. Blank uses `type`.                                                                                                                         |                                |
| `facilities_id (optional)` | Optional  | Indonesian room facilities, separated by commas. Blank uses `facilities`.                                                                                        |                                |
| `notes_id (optional)`      | Optional  | Indonesian room note. Blank uses `notes`.                                                                                                                        |                                |

Status values shown on the website:

| Indonesian Sheet value | English Sheet value | Indonesian display label | English display label |
| ---------------------- | ------------------- | ------------------------ | --------------------- |
| `kosong`               | `available`         | `Tersedia`               | `Available`           |
| `dibooking`            | `booked`            | `Dibooking`              | `Booked`              |
| `terisi`               | `occupied`          | `Terisi`                 | `Occupied`            |

Important rules for `type`:

- The `type` column groups rooms into room types on the location page. `Deluxe AC` and `deluxe ac` are the same type, but `Deluxe AC` and `Deluxe A/C` become two types.
- One type should have one price, one size, and one facilities list. If prices differ, the type card shows the lowest price with a `+`. If sizes differ, the card shows a size range.
- Facilities shown are the intersection: only what every room of that type has.

The required columns for the `rooms` tab according to the Sheet check are `code`, `location_slug`, and `status`. The template also marks `active` as required so rows are not hidden accidentally.

## The `floor_plan` tab (optional)

Draw each floor's layout so visitors can picture where rooms sit: rows, hallway, doors, stairs, elevator, and compass direction. It may be empty or left out completely. Without this tab, the room map shows as a plain list of room boxes per floor. You can also draw only part of it; a floor with no floor plan rows uses the plain list.

One row in this tab equals one row of boxes on the drawing, from front to back. Every column is required except `direction (optional)`.

| Column                 | Required? | Content and accepted values                                                                           | Example                       |
| ---------------------- | --------- | ----------------------------------------------------------------------------------------------------- | ----------------------------- |
| `location_slug`        | Required  | Must match a `slug` in the `locations` tab exactly.                                                   | `canggu`                      |
| `floor`                | Required  | Number, same as `floor` in the `rooms` tab.                                                           | `1`                           |
| `row`                  | Required  | Floor plan row order. `1` is the front row, then `2`, `3`, and so on.                                 | `2`                           |
| `cells`                | Required  | Box contents from left to right, separated by commas. Room code, marker, dot, or free text.           | `A1, A2, hallway, A3, stairs` |
| `direction (optional)` | Optional  | Compass direction on one row of a floor: `north`, `south`, `east`, or `west`. Blank means no compass. | `north`                       |

Recognised `cells` tokens:

- A room code such as `A1`. It must match `code` in the `rooms` tab for the same location and floor. Upper or lower case are the same.
- `door`, `stairs`, `elevator`, `hallway` show with an icon. The Indonesian names `pintu`, `tangga`, `lift`, `lorong` and the alias `corridor` are also accepted.
- A dot `.` means an empty box, used to line positions up.
- Other text such as `WC`, `Kitchen`, or `Laundry` shows as written as a marker.

An unrecognised `direction` value is treated as blank. A mistyped room code never hides a room: rooms not placed on the drawing appear in the `Not mapped` section under that floor's plan. A missing `floor_plan` tab is only recorded as an optional note on the `Refresh website` page.

## Data validation and formatting in the template

The `.xlsx` template already brings dropdowns, status colours, column notes, and comments:

1. `locations!K2:K200` (`active`): dropdown `TRUE,FALSE`.
2. `rooms!G2:G400` (`status`): dropdown `available`, `booked`, `occupied` with status colours.
3. `rooms!B2:B400` (`location_slug`): dropdown from `locations!A2:A50`.
4. `rooms!E2:E400` (`type`): dropdown with the existing type names. Add a new item whenever you add a new type.
5. `rooms!K2:K400` (`active`): dropdown `TRUE,FALSE`.
6. `floor_plan!A2:A400` (`location_slug`): dropdown from `locations!A2:A50`.
7. `floor_plan!E2:E400` (`direction`): dropdown `north`, `south`, `east`, `west`.

If you build a Sheet from scratch, have the developer set these once to prevent phone typos. Protecting row 1 in every data tab (right-click > Protect range) is also recommended so only the owner can change column names.

## Accepted Indonesian names

The website reads English names first, then accepts Indonesian names as aliases. Keep one style within a Sheet.

| Part                 | Indonesian name                                                                         | English alias                                                                           |
| -------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Tabs                 | `config`, `lokasi`, `kamar`, `denah`                                                    | `config`, `locations`, `rooms`, `floor_plan`                                            |
| `config` keys        | `wa_default`, `alamat_kantor`, `bahasa`, `mata_uang`, `warna_utama`, `warna_aksen`      | `whatsapp`, `office_address`, `main_language`, `currency`, `main_color`, `accent_color` |
| `config` keys        | `judul_utama`, `judul_kamar`, `judul_ketersediaan`, `judul_kontak`, `teks_kontak`       | `headline`, `rooms_heading`, `availability_heading`, `contact_heading`, `contact_text`  |
| `locations` columns  | `nama`, `alamat`, `deskripsi`, `fasilitas`, `nomor_wa`, `foto_urls`, `aktif`            | `name`, `address`, `description`, `facilities`, `whatsapp`, `photo_urls`, `active`      |
| `rooms` columns      | `kode`, `lokasi_slug`, `lantai`, `luas_m2`, `tipe`, `harga_bulanan`, `catatan`, `aktif` | `code`, `location_slug`, `floor`, `size_m2`, `type`, `monthly_price`, `notes`, `active` |
| `floor_plan` columns | `lokasi_slug`, `lantai`, `baris`, `sel`, `arah`                                         | `location_slug`, `floor`, `row`, `cells`, `direction`                                   |
| `status` values      | `kosong`, `dibooking`, `terisi`                                                         | `available`, `booked`, `occupied`                                                       |
| `direction` values   | `utara`, `selatan`, `timur`, `barat`                                                    | `north`, `south`, `east`, `west`                                                        |
| `cells` markers      | `pintu`, `tangga`, `lift`, `lorong`                                                     | `door`, `stairs`, `elevator`, `hallway`, `corridor`                                     |

The `_id` and `_en` suffixes on text columns and text keys are also accepted. If the `lokasi` tab is not recognised, the website tries the English tabs (`locations`, `rooms`, `floor_plan`). For an English Sheet, use all three English tab names together.

## Sharing

File > Share > General access > Anyone with the link > Viewer. Without this the website cannot read the data and uses the last saved copy that was read successfully.

Run `npm run check:sheet -- <id-or-link>` before using a new Sheet or after changing its structure. That command validates with the same schemas and prints one line per problem.

## Error tolerance

- A mistyped cell only skips that row, the rest still shows, and the row is named on the `Refresh website` page.
- An unknown or blank `status` is treated as `occupied`, so a room is never sold by mistake.
- A blank `type` is treated as `Standard`.
- Prices written as `Rp 1.850.000` or `1,250,000` still parse as numbers, but the template uses plain numbers without separators.
- A missing column or revoked sharing makes the website use the last saved copy. If the Sheet has never been read successfully, the page `Room availability cannot be shown right now` appears.
- A network or HTTP failure reading the `rooms` tab is an outage, not "no rooms": the website keeps using the last saved copy. A `rooms` tab that is truly missing or empty means the location has no rooms yet.
