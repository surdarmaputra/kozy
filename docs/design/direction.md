---
title: Design direction, "Lampu menyala"
status: approved 2026-12-28
---

The owner asked for a site that looks "more appealing but still clean and
simple", makes visitors "feel cozy" and "willing to book". They approved
direction A and all its defaults with "go".

**Idea:** each building is drawn as a house whose windows are its real rooms.
A lit window means the room is available. The page feels like coming home, and
availability reads at a glance.

## Reference images

Home page, the approved look. Match these; rebuild with the repo's components.

- Desktop: `home-a-1280-full.jpg`, first screen `home-a-1280.jpg`
- Mobile: `home-a-390-full.jpg`, first screen `home-a-390.jpg`

The photos are Unsplash stock, not Kozy rooms. Real photos come from the Sheet.

## Colour

Default tokens live in `src/styles.css` (these hex values may become `oklch`).
The owner may override `warna_utama` and `warna_aksen` in the Sheet `config`;
`themeVars` in `src/lib/theme.ts` converts valid `#rrggbb` values to token
overrides at runtime and adjusts contrast. Blank or malformed values keep the
stylesheet defaults. `warna_utama` drives `night`, `wall`, `roof`,
`window-terisi`, `night-muted`, and `primary-hover`; `warna_aksen` drives
`lamp`, `lit`, and `status-kosong-surface`. Other status colours stay
semantic.

| Role                                | Value     |
| ----------------------------------- | --------- |
| Lamp field: hero, contact band      | `#ffd873` |
| Lit window, availability tag        | `#ffe08a` |
| Night: evening band, primary button | `#123b2f` |
| House wall                          | `#1c4d3e` |
| Roof                                | `#2b6552` |
| Primary hover, check icons          | `#0f6b49` |
| Text                                | `#17302a` |
| Secondary text on white             | `#4c635a` |
| Secondary text on lamp              | `#354a35` |
| Secondary text on night             | `#c4dacf` |
| Page                                | `#ffffff` |
| Quiet fill: secondary buttons       | `#eef4ee` |
| Hairline                            | `#d6e2d8` |
| Window, dibooking                   | `#8a6a2c` |
| Window, terisi                      | `#0c2c23` |

No cream page background, gradient text, glow shadows or extra accent hue.

Status always has a second cue besides colour. On white (the floor plan):
tersedia is a solid lamp tile with dark text, dibooking is an outlined tile
with a lighter fill, terisi is a flat grey-green tile. A room note is marked
with a small note icon, never with a coloured dot.

## Type

- Headings, prices and brand: Gabarito Variable, 700, tracking -0.015em.
- Everything else: Figtree Variable, 17px / 1.6 body.
- Numbers use tabular figures. No monospace.
- Desktop h1 76/0.98, h2 48/1.05, h3 25. Mobile h1 45, h2 35.

## Shape and spacing

- Content width 1200 with 40px gutters; 20px on mobile.
- Sections 96px top and bottom; 60px on mobile.
- Radius: hero photo 32, room photo 24, button 14, window 11, tag 10.
- Rooms are open listings (photo, then text), not boxed cards. Two large, then
  three across on desktop; one column on mobile.

## Motion

- One moment: windows switch on as the evening band scrolls into view.
- Room photo scales to 1.035 on hover. A lit window lifts 3px.
- Ease `cubic-bezier(.16, 1, .3, 1)`. Content is visible without animation, and
  `prefers-reduced-motion` removes all of it.

## Home, in order

1. Hero: "Kamar kos yang rasanya seperti pulang" on every Kozy site, then the
   owner's `tagline`, "Lihat N kamar tersedia", and the lowest price.
2. "Pilih kamarmu": every type with an available room, cheapest first.
   "Chat via WhatsApp" carries the type context; "Lihat detail" opens the
   existing type dialog.
3. Building band (default heading "Lampu menyala, kamarnya tersedia",
   overridable with `judul_ketersediaan`): one house per active location. Each
   floor is one row of windows, top floor first. A long floor row scrolls
   sideways inside itself and the first available window scrolls into view.
   Tapping a lit window opens the existing room dialog. More than 6 locations
   show the first 6 houses behind a "Tampilkan semua lokasi (N)" / "Show all
   locations (N)" button. With no rooms at all the heading falls back to
   "Lokasi" / "Locations" and each house shows only its location card.
4. Shared facilities: only what every active location has.
5. "Ada yang mau ditanyakan?" contact band, then the footer.

"Cara kerjanya" and the three-number strip are removed.

## States the images do not show

- One location: one house, and copy that never says "kedua lokasi".
- More than 6 locations: the first 6 houses show, with a show-all button for
  the rest. Houses wrap to further rows inside that grid.
- Nothing available: the hero button reads "Lihat kamar", every type is listed
  with "Penuh", and the evening heading does not claim that lamps are on.
- A floor with many rooms: that floor row scrolls sideways; codes stay readable
  at 390px.
- Missing photo: a quiet lamp-and-night window panel, never a broken image.
- No rooms at all: the rooms section and room navigation are hidden, the hero
  button reads "Lihat lokasi", and houses show location cards only.
- No shared facilities or no price: hide that part, never show "Rp 0".
- Blank second-language text: the filled language appears in both versions; no
  automatic translation.

## Recorded differences

- The footer keeps the full pre-revamp content and links (brand, office
  address, WhatsApp number, location links, copyright) as task 1.1 required, so
  it is taller than the single footer line in the reference images.
