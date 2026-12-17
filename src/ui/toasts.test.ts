import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toasts } from './toasts'

const reducedMotion = (matches: boolean) => vi.fn(() => ({ matches }))

describe('toasts', () => {
  beforeEach(() => vi.stubGlobal('document', {}))
  afterEach(() => {
    toasts.clear()
    vi.unstubAllGlobals()
  })

  it('shows at most three at a time', () => {
    for (const title of ['a', 'b', 'c', 'd']) toasts.add({ title })
    expect(toasts.visibleToasts).toHaveLength(3)
  })

  it('wraps updates in a view transition when the browser has one', () => {
    const startViewTransition = vi.fn((update: () => void) => update())
    vi.stubGlobal('document', { startViewTransition })
    vi.stubGlobal('matchMedia', reducedMotion(false))
    toasts.add({ title: 'Export ready' })
    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(toasts.visibleToasts).toHaveLength(1)
  })

  it('skips the view transition when motion is reduced', () => {
    const startViewTransition = vi.fn()
    vi.stubGlobal('document', { startViewTransition })
    vi.stubGlobal('matchMedia', reducedMotion(true))
    toasts.add({ title: 'Export ready' })
    expect(startViewTransition).not.toHaveBeenCalled()
    expect(toasts.visibleToasts).toHaveLength(1)
  })
})
