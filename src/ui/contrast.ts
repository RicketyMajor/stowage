export type Oklch = readonly [l: number, c: number, h: number]

// WCAG 2 relative luminance of an oklch color: OKLab -> linear sRGB (Ottosson's matrices), clamped to the gamut.
export function luminance([l, c, h]: Oklch): number {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const lms = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ] as const
  const clamp = (x: number) => Math.min(Math.max(x, 0), 1)
  const r = clamp(4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2])
  const g = clamp(-1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2])
  const bl = clamp(-0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2])
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl
}

export function contrastRatio(x: Oklch, y: Oklch): number {
  const a = luminance(x)
  const b = luminance(y)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

// Reads `oklch(L C H)` as written in tokens.css and as browsers serialize computed colors.
export function parseOklch(value: string): Oklch {
  const m = value.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)/)
  if (!m) throw new Error(`not an oklch color: ${value}`)
  return [Number(m[1]) / (m[2] ? 100 : 1), Number(m[3]), m[4] === 'none' ? 0 : Number(m[4])]
}

export type ContrastPair = { fg: string; bg: string; min: 3 | 4.5 }

// Every text/background pair the UI uses (4.5:1) and every control edge or meaningful mark (3:1).
// tokens.test.ts checks them in both themes; the Foundations/Colors story measures them live.
export const contrastPairs: readonly ContrastPair[] = [
  { fg: '--ink', bg: '--surface', min: 4.5 },
  { fg: '--ink', bg: '--ground', min: 4.5 },
  { fg: '--ink', bg: '--surface-raised', min: 4.5 },
  { fg: '--ink', bg: '--hover', min: 4.5 },
  { fg: '--ink', bg: '--selected', min: 4.5 },
  { fg: '--ink-muted', bg: '--surface', min: 4.5 },
  { fg: '--ink-muted', bg: '--ground', min: 4.5 },
  { fg: '--ink-muted', bg: '--track', min: 4.5 },
  { fg: '--ink-muted', bg: '--hover', min: 4.5 },
  { fg: '--on-action', bg: '--action', min: 4.5 },
  { fg: '--on-action', bg: '--action-hover', min: 4.5 },
  { fg: '--on-action', bg: '--action-pressed', min: 4.5 },
  { fg: '--on-need', bg: '--need', min: 4.5 },
  { fg: '--on-critical', bg: '--critical', min: 4.5 },
  { fg: '--critical', bg: '--surface', min: 4.5 },
  { fg: '--critical', bg: '--hover', min: 4.5 },
  { fg: '--rail-ink', bg: '--rail', min: 4.5 },
  { fg: '--rail-ink', bg: '--rail-active', min: 4.5 },
  { fg: '--rail-ink-muted', bg: '--rail', min: 4.5 },
  { fg: '--rail-ink-muted', bg: '--rail-active', min: 4.5 },
  { fg: '--rail-ink-faint', bg: '--rail', min: 4.5 },
  { fg: '--rail-ink-faint', bg: '--rail-active', min: 4.5 },
  { fg: '--rail-ink-strong', bg: '--rail-active', min: 4.5 },
  { fg: '--edge', bg: '--surface', min: 3 },
  { fg: '--edge', bg: '--ground', min: 3 },
  { fg: '--focus-ring', bg: '--surface', min: 3 },
  { fg: '--focus-ring', bg: '--ground', min: 3 },
  { fg: '--rail-focus-ring', bg: '--rail', min: 3 },
  { fg: '--positive', bg: '--surface', min: 3 },
  // Zone swatches sit on the table surface and on the ground (filters, chips).
  ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) =>
    (['--surface', '--ground'] as const).map((bg) => ({ fg: `--zone-${n}`, bg, min: 3 as const })),
  ),
]
