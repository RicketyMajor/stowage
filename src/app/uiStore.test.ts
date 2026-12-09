import { describe, expect, it, vi } from 'vitest'
import indexHtml from '../../index.html?raw'

// The pre-paint script in index.html, run against fakes: the real code, not a copy.
const prePaint = indexHtml.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? ''

function runPrePaint(stored: string | null) {
  const root = { dataset: {} as Record<string, string | undefined> }
  new Function('localStorage', 'document', prePaint)(
    { getItem: () => stored },
    { documentElement: root },
  )
  return root.dataset.theme
}

describe('theme before paint', () => {
  it('leaves the system theme when nothing is stored', () => {
    expect(prePaint).toContain('stowage-ui')
    expect(runPrePaint(null)).toBeUndefined()
  })

  it('ignores a value it cannot read', () => {
    expect(runPrePaint('not json')).toBeUndefined()
    expect(runPrePaint('{"state":{"theme":"neon"}}')).toBeUndefined()
  })

  it('applies the theme the store saved, and clears it for system', async () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => void storage.set(key, value),
      removeItem: (key: string) => void storage.delete(key),
    })
    const root = { dataset: {} as Record<string, string | undefined> }
    vi.stubGlobal('document', { documentElement: root })
    const { useUiStore } = await import('./uiStore')

    useUiStore.getState().setTheme('dark')
    expect(root.dataset.theme).toBe('dark')
    expect(runPrePaint(storage.get('stowage-ui') ?? null)).toBe('dark')

    useUiStore.getState().setTheme('system')
    expect(root.dataset.theme).toBeUndefined()
    expect(runPrePaint(storage.get('stowage-ui') ?? null)).toBeUndefined()
    vi.unstubAllGlobals()
  })
})
