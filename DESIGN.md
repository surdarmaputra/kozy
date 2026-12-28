---
name: Kozy
description: Cosy multi-location room catalogue in the "Lampu menyala" direction
colors:
  lamp: '#ffd873'
  lit: '#ffe08a'
  night: '#123b2f'
  wall: '#1c4d3e'
  roof: '#2b6552'
  text: '#17302a'
  page: '#ffffff'
  quiet-fill: '#eef4ee'
  hairline: '#d6e2d8'
typography:
  display:
    fontFamily: 'Gabarito Variable, sans-serif'
    fontWeight: 700
    letterSpacing: '-0.015em'
  body:
    fontFamily: 'Figtree Variable, sans-serif'
    fontSize: '17px'
    lineHeight: 1.6
rounded:
  tag: '10px'
  window: '11px'
  button: '14px'
  room-photo: '24px'
  hero-photo: '32px'
---

# Kozy Design System

## Overview

Kozy's approved direction is "Lampu menyala": every building is drawn as a
house whose windows are its real rooms, and a lit window means the room is
available. The page feels like coming home, and availability reads at a glance.
The exact colours, type, spacing, motion and states are specified in
[`docs/design/direction.md`](docs/design/direction.md); the reference images
sit beside it in `docs/design/`. Those documents are the source of truth.
Tokens live in `src/styles.css`. One light theme only.

## Colors

Lamp yellow for the hero, contact band and lit windows; deep night green for
the evening band and primary actions; white for the page. House wall and roof
get their own green steps. Status is never colour alone: each state has its
own fill style and icon in `src/components/status-badge.tsx`.

## Typography

Gabarito Variable 700 for headings, prices and the brand; Figtree Variable for
body copy at 17px / 1.6. Numbers use tabular figures via `.num`. No monospace.

## Shapes and Motion

Radius follows the object: tag 10, window 11, button 14, room photo 24, hero
photo 32. One authored moment: windows switch on as the evening band scrolls
into view (`.lamp-on`); room photos scale to 1.035 on hover; a lit window
lifts 3px. Content is visible without animation, and `prefers-reduced-motion`
removes all motion.

See [`docs/design/direction.md`](docs/design/direction.md) for the full
approved direction, including the home page order and the states the mockups
do not show.
