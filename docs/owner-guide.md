# How to update the website content

Every change is made in Google Sheets. There is no other app to install and no need to contact the developer for everyday changes.

There are two templates and guides:

- Indonesian template: `docs/kozy-sheet-template.xlsx`, with tabs `Mulai di sini`, `🔒 Ringkasan`, `config`, `lokasi`, `kamar`, and `denah`.
- English template: `docs/kozy-sheet-template-en.xlsx`, with tabs `Start here`, `🔒 Summary`, `config`, `locations`, `rooms`, and `floor_plan`.

This guide uses the tab and column names from the English template. The Indonesian template uses Indonesian names, and the site accepts the Indonesian names as aliases. Every tab, column, and key is listed in [`sheet-template-en.md`](sheet-template-en.md).

## What you need at minimum

The minimum for the website to show up: the `config` tab and one row in the `locations` tab.

- In `config`: fill `brand` and `whatsapp` with your real WhatsApp number. Replace the example number `6280000000000` with your own number.
- In `locations`: fill `slug`, `name`, and `active` = `TRUE`.

Rooms, prices, sizes, floors, photos, and the floor plan are optional. The site hides sections that are blank:

- no rooms yet: the rooms section and rooms link are hidden, the location page still shows;
- no price yet: price labels are hidden;
- no photo yet: the photo panel is replaced by a colour panel;
- no shared facilities yet: the shared facilities section is hidden;
- no floor plan rows yet: the floor map uses the plain room list.

Cream cells can be edited. Pale green cells in `🔒 Summary` are read only. Grey cells in the `key` column of `config` are locked. The `Start here` tab has a short recap and the colour key; the website does not read it.

## 1. Share the Sheet

1. Open the Google Sheet.
2. Click File > Share > General access.
3. Choose Anyone with the link, then Viewer.
4. Close the Share window.

Without this the website cannot read the Sheet. It then shows the last saved copy. If the website has never managed to read the Sheet, visitors see the page `Room availability cannot be shown right now`.

## 2. Set up the refresh link

Do this once when you first use the Sheet.

1. Open the `Start here` tab (Indonesian template: `Mulai di sini`).
2. Find the `🔄 Refresh website` section. There are two cream cells:
   - the website address cell, showing the example `https://namawebsite.com`;
   - the secret cell from the developer, showing the example `CHANGE_ME` (Indonesian template: `GANTI_INI`).
3. Replace the address cell with your website address, for example `https://kozy-anda.vercel.app`.
4. Replace the secret cell with the `PURGE_SECRET` from the developer. The same secret is in the hosting settings.
5. Press Enter. The pale green cell below turns into the `Refresh website` link. If it still says `Fill in the two cream cells first`, check that both cream cells are filled and no longer placeholders.
6. Open the `Refresh website` link to test it. That page shows the data source and the result of reading the Sheet.

Use this link from your phone whenever you want to refresh the website. Without the link, changes still appear on their own within 1 to 2 minutes.

This secret can only ask the website to read the Sheet again. Never write any other secret in the Sheet. Other secrets, such as tokens or API keys, belong only in the hosting settings.

## 3. Change a room status

The status is in the `status` column of the `rooms` tab.

1. Open the `rooms` tab on your phone or computer.
2. Find the room row, tap the `status` cell, and choose from the dropdown:
   - `available`: the room is free. The website shows `Available`.
   - `booked`: the room is being held. The website shows `Booked`.
   - `occupied`: the room is taken. The website shows `Occupied`.
3. Open the `Refresh website` link from the `Start here` tab, or wait 1 to 2 minutes.
4. Reload the website. On a phone, pull down to refresh.

The Indonesian template uses the values `kosong`, `dibooking`, and `terisi`. Both sets of values are accepted. A status value that is not recognised or is blank is treated as `occupied`, so a room never looks bookable by mistake.

## 4. Change a price

1. Open the `rooms` tab, column `monthly_price`.
2. Write the number only, for example `80`. Do not type a currency symbol or code; the website adds it automatically.
3. If the price of a room type changes, change every room row of that type so they match. If prices within one type differ, the type card shows the lowest price with a `+`.
4. Open the `Refresh website` link or wait 1 to 2 minutes.

A blank or 0 price shows `Ask us`, and the starting price on the home page is hidden. Price formatting follows `currency` and the page language. The website does not convert currency values.

## 5. Change photos

1. Upload the photo to Google Drive.
2. Right-click the file > Share > Anyone with the link, then Viewer.
3. Copy the file link.
4. Paste the link into the `photo_urls` column:
   - in the `locations` tab for location photos;
   - in the `rooms` tab for room and room type photos.
5. Separate several links with commas. The first link is the main photo.
6. Open the `Refresh website` link or wait 1 to 2 minutes.

Google Drive links are turned into thumbnails automatically. The first photo of the first active location that has photos becomes the home page hero photo. Use bright landscape photos so they look neat.

## 6. Add a room type

Room types do not have their own tab. A type comes from the `type` column in the `rooms` tab.

1. Open the `rooms` tab.
2. Tap the `type` cell on a room row and pick a type from the dropdown. For a new type, add its name through Data > Data validation on that column, or type the type name directly into the cell.
3. Write the type name exactly the same for every room of that type. Upper and lower case are treated as the same, but the spelling must match. `Deluxe AC` and `Deluxe A/C` become two different types.
4. Fill price, size, floor, facilities, and photos for those rooms. If prices or sizes differ, the type card shows the lowest price with `+` or a size range. Facilities shown are only the ones every room of that type has.
5. Open the `Refresh website` link or wait 1 to 2 minutes.

The new type appears straight away on the location page and in the `Pick your room` section of the home page while it has an `available` room. A blank `type (optional)` cell is treated as `Standard`.

## 7. Add a location

1. Open the `locations` tab and add a new row below the last row.
2. Fill at minimum `slug`, `name`, and `active` = `TRUE`.
   - `slug`: the page address, lowercase with no spaces, and unique. Example: `ubud`. Never use the same slug twice.
   - `name`: the location name shown on the website.
3. Fill other columns when needed: `address (optional)`, `gmaps_url (optional)`, `lat (optional)`, `lng (optional)`, `description (optional)`, `facilities (optional)`, `whatsapp (optional)`, and `photo_urls (optional)`. `whatsapp` may be blank; the website uses the main number from `config`.
4. Open the `rooms` tab, add room rows for the new location, and pick that location's `slug` in the `location_slug` column.
5. Open the `Refresh website` link or wait 1 to 2 minutes.

The page `/locations/ubud` exists straight away. The other language adds a prefix: `/en/locations/ubud` or `/id/locations/ubud`. The new location's house appears on the home page.

## 8. Add second-language text

The website has two languages: Indonesian and English. Text you fill is used in both languages when the other language is blank. The website does not translate automatically.

1. Choose the main language in the `main_language (optional)` key of the `config` tab. Use `id` for Indonesian or `en` for English. The English template is already filled with `en`; the Indonesian template with `id`.
2. Fill the main text in the column without a language suffix. Examples: `description (optional)`, `facilities (optional)`, `type (optional)`, `notes (optional)`, or the `tagline (optional)` row in the `config` tab.
3. Fill the other language text in the column ending in `_id` on the English template (or `_en` on the Indonesian template):
   - `locations` tab: `description_id (optional)` and `facilities_id (optional)`;
   - `rooms` tab: `type_id (optional)`, `facilities_id (optional)`, and `notes_id (optional)`;
   - `config` tab: the `tagline_id (optional)` row.
4. The template does not have rows for headlines and contact text yet. If needed, add new rows to the `config` tab using the `headline`, `rooms_heading`, `availability_heading`, `contact_heading`, or `contact_text` key plus the `_id` suffix. On the Indonesian template, use the `_en` suffix instead.
5. Open the `Refresh website` link or wait 1 to 2 minutes.

Leave the other-language column blank if you do not want to translate: the main text is used in both languages automatically. The location name (`name`) and room code (`code`) are not translated. Translated room type names are grouped per type, so one type never splits into two cards.

## 9. Change colours, headline, language, and currency

Everything is in the `config` tab, `value` column. Do not change the `key` column; only fill the `value` column.

### Colour

1. `main_color (optional)`: the main website colour, format `#rrggbb`. Example: `#123b2f`. Changes the night colour, house wall, roof, occupied window, and primary button. Text is adjusted automatically so it stays readable.
2. `accent_color (optional)`: the accent colour, format `#rrggbb`. Example: `#ffd873`. Changes the yellow lamp field, available window, and available tag.
3. Leave the value blank to return to the default colours. A colour with the wrong format is treated as blank and reported on the `Refresh website` page.

### Headline and identity

4. `headline (optional)`: the large home page headline. When blank, the website uses `A boarding house that feels like home` in English and `Kamar kos yang rasanya seperti pulang` in Indonesian.
5. `rooms_heading (optional)`: the heading of the room list section. When blank, it uses `Pick your room` or `Pilih kamarmu`.
6. `availability_heading (optional)`: the heading of the house window section. When blank, the heading is chosen automatically from the room statuses: `The lamps are on, rooms are available`, `No rooms are available yet`, or `All rooms are full right now`.
7. `contact_heading (optional)` and `contact_text (optional)`: the heading and sentence in the contact section. When blank, the website uses `Have a question?` and the default sentence.
8. `brand`, `tagline (optional)`, and `office_address (optional)`: website name, opening sentence, and footer address.

### Language and currency

9. `main_language (optional)`: use `id` or `en`. Sets the main language and the language for the unprefixed address. The other language can still be opened through `/en` or `/id`.
10. `currency (optional)`: a 3-letter ISO 4217 currency code. Examples: `IDR`, `USD`, `SGD`. The website only changes how prices are formatted, it does not convert the numbers.

After changing a value, open the `Refresh website` link or wait 1 to 2 minutes.

## 10. Hide a location or room

Do not delete the row. Change the `active` column to `FALSE`.

1. Open the `locations` or `rooms` tab.
2. On the row you want to hide, change `active` from `TRUE` to `FALSE`.
3. Open the `Refresh website` link or wait 1 to 2 minutes.

The data stays saved. Change it back to `TRUE` to show the row again. A blank `active` cell is treated as `FALSE`, so fill `TRUE` for every row that must show.

## 11. Draw the floor plan (optional)

The `floor_plan` tab may be empty or left out completely. Without this tab, the room map shows as a plain list of room boxes per floor. You can draw only part of it; a floor with no floor plan rows uses the plain list.

1. Open the `floor_plan` tab. One row equals one row of boxes on the drawing, from front to back.
2. Fill `location_slug` (pick a slug from the dropdown), `floor` (a number, same as `floor` in the `rooms` tab), and `row` (`1` is the front row, then `2`, `3`, and so on).
3. Fill `cells` from left to right, separated by commas. Example: `A1, A2, hallway, A3, stairs`.
   - Room codes must match `code` in the `rooms` tab for that location and floor. Upper and lower case are the same.
   - `door`, `stairs`, `elevator`, `hallway` show with an icon. The Indonesian names `pintu`, `tangga`, `lift`, `lorong` and the alias `corridor` are also accepted.
   - A dot `.` means an empty box.
   - Other text such as `WC` or `Kitchen` shows as written.
4. The `direction (optional)` column may be blank. Put `north`, `south`, `east`, or `west` in one row of a floor to show a compass. The Indonesian names `utara`, `selatan`, `timur`, `barat` are also accepted.
5. Open the `Refresh website` link or wait 1 to 2 minutes.

A mistyped room code never hides a room. Rooms not placed on the drawing appear in the `Not mapped` section under that floor's plan. Each floor with a plan shows the heading Floor plan for floor followed by the floor number.

## 12. Read the refresh page

Open the `Refresh website` link from the `Start here` tab or from the bookmark the developer gave you.

The page shows one of these messages:

- `Website updated`: it worked. Open a location page and pull down to refresh. Changes show up within a minute.
- `Cache cleared, but the Sheet could not be read`: there is no saved copy yet, so visitors see the unavailable page for now. Check File > Share > Anyone with the link, Viewer, then open this link once more.
- `Wrong secret`: the link does not match `PURGE_SECRET`. Open it again from the link in the `Start here` tab, do not type it by hand.
- `Refresh is not enabled yet`: `PURGE_SECRET` is still empty in the hosting settings. Ask the developer to fill it once.

When it succeeds, the page also shows:

- `Data source`: `Google Sheet (live)` means the website is reading the Sheet. `Saved copy, Sheet unreachable` means the Sheet cannot be read and the website uses the last saved copy. `Sample data, SHEET_ID is not set` means the website is not connected to the Sheet yet.
- `Read`: the number of active locations and rooms read (example display: 2 locations, 27 rooms).
- `Main language`: `Bahasa Indonesia` or `English`.
- `Currency`: the currency code in use, for example `IDR`.
- `No problems found in the Sheet`, or `Problems in the Sheet` with a numbered list naming the tab, row, and column to fix.
- `Optional`: optional notes, for example when the `floor_plan` tab is missing.
- The `Copy result` button to copy the summary, and `Open website` to go back to the site.

Fix the problems starting from the top of the list, then open the `Refresh website` link again. Without the link, changes appear on their own within 1 to 2 minutes, and while the Sheet has a problem visitors see the last saved copy that was read successfully.

## 13. How the landing page is laid out

The sections of the home page, in order:

1. Hero headline (`headline`, default `A boarding house that feels like home`), `tagline`, button `View ${count} available rooms` (the number on screen follows the room count; or `View rooms` when all rooms are full, or `View location` when there are no rooms yet), and the starting price.
2. `Pick your room` (or `rooms_heading`): types that still have an `available` room, cheapest first. Each card has a `Chat via WhatsApp` button and a `View details` button. When all rooms are full, every type is still listed with the `Full` label. This section is hidden when there is no room data.
3. The house window section (default heading `The lamps are on, rooms are available`, or `availability_heading`): one house per active location. In each house, one row of windows per floor.
   - A long floor row scrolls sideways instead of wrapping down. The first available room window is scrolled into view automatically.
   - A lit window means `Available`, an outlined window means `Booked`, and a flat grey-green window means `Occupied`. Tap a lit window to open the room detail. The status legend is above the houses.
   - When there are more than 6 locations, only the first 6 houses show. The `Show all locations (${count})` button (with the location count) reveals the rest.
   - When there are no rooms at all, the section heading becomes `Locations` and each house shows only the location card without windows.
4. `Shared amenities`, `Shared at both locations`, or `Shared at every location`: facilities every active location has. Hidden when there are none.
5. The contact section `Have a question?` with a `Chat via WhatsApp` button, then the footer.

The header shows the `brand` name, `Rooms` and `Locations` links when relevant, and the Indonesian and English language choices. The default language follows `main_language (optional)`; the other language can be opened through `/en` or `/id`. A location page is at `/locations/<slug>` (other language: `/en/locations/<slug>` or `/id/locations/<slug>`). Sections with blank data are hidden, never showing a 0 price or a broken image.

## 14. If something looks wrong

- A change is not visible yet: open the `Refresh website` link, then reload the page. Without the link, wait 1 to 2 minutes.
- `Room availability cannot be shown right now` appears: the website cannot read the Sheet and has no saved copy. Check sharing and tab names.
- The website shows old data: check `Data source` on the `Refresh website` page. If it says `Saved copy, Sheet unreachable`, check File > Share > Anyone with the link, Viewer.
- `Problems in the Sheet` appears: fix the tab, row, and column named in the list, then open the `Refresh website` link again.
- A room or location is missing: check `active` = `TRUE`, the `status` value, and that `location_slug` matches `slug` in the `locations` tab.
- A photo is not showing: make sure the file in Google Drive is shared Anyone with the link, then paste the file link, not a folder link.
- Price or currency looks wrong: check `monthly_price` is a number and `currency` is a 3-letter code. The website does not convert currency.
