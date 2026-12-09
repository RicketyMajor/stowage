import { describe, expect, it } from 'vitest'
import tokensCss from './tokens.css?raw'
import { contrastPairs, contrastRatio, parseOklch } from './contrast'

const declarations = new Map(
  [...tokensCss.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [
    name!,
    value!.trim(),
  ]),
)

// Follows light-dark() and var() down to the primitive oklch() a theme ends up using.
function resolve(token: string, theme: 'light' | 'dark'): string {
  const value = declarations.get(token)
  if (value === undefined) throw new Error(`unknown token ${token}`)
  const pair = value.match(/^light-dark\((.+?),\s*(.+)\)$/)
  const picked = pair ? pair[theme === 'light' ? 1 : 2]!.trim() : value
  const reference = picked.match(/^var\((--[\w-]+)\)$/)
  return reference ? resolve(reference[1]!, theme) : picked
}

describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
  it.each(contrastPairs)('$fg on $bg reaches $min:1', ({ fg, bg, min }) => {
    const ratio = contrastRatio(parseOklch(resolve(fg, theme)), parseOklch(resolve(bg, theme)))
    expect(ratio).toBeGreaterThanOrEqual(min)
  })
})

describe('component styles', () => {
  const sheets = import.meta.glob('/src/**/*.module.css', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>

  it('use tokens, never literal colors or durations', () => {
    for (const [file, css] of Object.entries(sheets)) {
      // Vitest blanks CSS unless `test.css` is on (vite.config.ts); an empty read would pass vacuously.
      expect(css.trim(), `${file} read as empty`).not.toBe('')
      expect(css, file).not.toMatch(
        /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(|\b\d*\.?\d+m?s\b/i,
      )
    }
  })
})
