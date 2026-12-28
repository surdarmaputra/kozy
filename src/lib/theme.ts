type Rgb = [number, number, number]

const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]
// Matches --lamp-muted in src/styles.css. Secondary copy on lamp uses it.
const LAMP_MUTED: Rgb = [0x35, 0x4a, 0x35]
const MIN_CONTRAST = 4.5
const HEX = /^#[0-9a-f]{6}$/i

function parseHex(value: string | undefined): Rgb | null {
  const raw = value?.trim()
  if (!raw || !HEX.test(raw)) return null
  return [
    parseInt(raw.slice(1, 3), 16),
    parseInt(raw.slice(3, 5), 16),
    parseInt(raw.slice(5, 7), 16),
  ]
}

function toHex(rgb: Rgb): string {
  return `#${rgb
    .map((channel) =>
      Math.max(0, Math.min(255, Math.round(channel)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

function mix(from: Rgb, to: Rgb, amount: number): Rgb {
  return [
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount,
  ]
}

function rounded(rgb: Rgb): Rgb {
  return [Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2])]
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: Rgb, b: Rgb): number {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

/** Moves `from` toward `to` by the smallest amount that reaches `target`
 *  contrast against `reference`, keeping the hue and staying as close to the
 *  owner's colour as the text rule allows. */
function adjustForContrast(
  from: Rgb,
  to: Rgb,
  reference: Rgb,
  target: number,
): Rgb {
  if (contrast(from, reference) >= target) return from
  let low = 0
  let high = 1
  for (let index = 0; index < 24; index++) {
    const mid = (low + high) / 2
    const candidate = rounded(mix(from, to, mid))
    if (contrast(candidate, reference) >= target) high = mid
    else low = mid
  }
  return rounded(mix(from, to, high))
}

/** Overrides the theme tokens an owner can set from the Sheet. Blank or
 *  malformed colours leave their tokens at the stylesheet defaults. */
export function themeVars(
  main?: string,
  accent?: string,
): Record<string, string> {
  const vars: Record<string, string> = {}

  const mainRgb = parseHex(main)
  if (mainRgb) {
    const night = adjustForContrast(mainRgb, BLACK, WHITE, MIN_CONTRAST)
    vars['--night'] = toHex(night)
    vars['--wall'] = toHex(mix(night, WHITE, 0.12))
    vars['--roof'] = toHex(mix(night, WHITE, 0.24))
    vars['--window-terisi'] = toHex(mix(night, BLACK, 0.25))
    vars['--night-muted'] = toHex(mix(night, WHITE, 0.77))
    vars['--primary-hover'] = toHex(mix(night, WHITE, 0.18))
  }

  const accentRgb = parseHex(accent)
  if (accentRgb) {
    const lamp = adjustForContrast(accentRgb, WHITE, LAMP_MUTED, MIN_CONTRAST)
    vars['--lamp'] = toHex(lamp)
    vars['--lit'] = toHex(mix(lamp, WHITE, 0.14))
    vars['--status-kosong-surface'] = toHex(lamp)
  }

  return vars
}
