import { describe, expect, it } from 'vitest'
import { stockLevel } from './stockLevel'

describe('stockLevel', () => {
  it('compares stock with the minimum', () => {
    expect(stockLevel(0, 15).level).toBe('out')
    expect(stockLevel(9, 30).level).toBe('below')
    expect(stockLevel(30, 30).level).toBe('ok')
    expect(stockLevel(73, 25).level).toBe('ok')
  })

  it('fills the ramp so the minimum sits at its middle', () => {
    expect(stockLevel(18, 25).fill).toBeCloseTo(0.36)
    expect(stockLevel(25, 25).fill).toBe(0.5)
    expect(stockLevel(37, 20).fill).toBeCloseTo(0.925)
    expect(stockLevel(73, 25).fill).toBe(1)
    expect(stockLevel(0, 15).fill).toBe(0)
  })

  it('handles a zero minimum', () => {
    expect(stockLevel(5, 0)).toEqual({ level: 'ok', fill: 1 })
    expect(stockLevel(0, 0)).toEqual({ level: 'out', fill: 0 })
  })
})
