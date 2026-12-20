import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toasts } from './toasts'

const reducedMotion = (matches: boolean) => vi.fn(() => ({ matches }))
// visibleToasts changes before wrapUpdate runs; only the subscribers (the region) prove the update went through.
let notified = vi.fn<() => void>()
let unsubscribe: () => void

describe('toasts', () => {
  beforeEach(() => {
    vi.stubGlobal('document', {})
    notified = vi.fn<() => void>()
    unsubscribe = toasts.subscribe(notified)
  })
  afterEach(() => {
    unsubscribe()
    toasts.clear()
    vi.unstubAllGlobals()
  })

  it('shows at most three at a time', () => {
    for (const title of ['a', 'b', 'c', 'd']) toasts.add({ title })
    expect(toasts.visibleToasts).toHaveLength(3)
    expect(notified).toHaveBeenCalledTimes(4)
  })

  it('wraps updates in a view transition when the browser has one', () => {
    let callback: (() => void) | undefined
    const startViewTransition = vi.fn((cb: () => void) => {
      callback = cb
      return { ready: Promise.reject(new Error('skipped')) }
    })
    vi.stubGlobal('document', { startViewTransition })
    vi.stubGlobal('matchMedia', reducedMotion(false))
    toasts.add({ title: 'Export ready' })
    expect(startViewTransition).toHaveBeenCalledOnce()
    expect(notified).not.toHaveBeenCalled()
    callback!()
    expect(notified).toHaveBeenCalledOnce()
  })

  it('skips the view transition when motion is reduced', () => {
    const startViewTransition = vi.fn()
    vi.stubGlobal('document', { startViewTransition })
    vi.stubGlobal('matchMedia', reducedMotion(true))
    toasts.add({ title: 'Export ready' })
    expect(startViewTransition).not.toHaveBeenCalled()
    expect(notified).toHaveBeenCalledOnce()
  })
})
