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

  it('compares fractional quantities (kg, l) without rounding', () => {
    expect(stockLevel(29.5, 30).level).toBe('below')
    expect(stockLevel(0.25, 0.5).fill).toBe(0.25)
  })

  // need follows the database's low-stock rule (stock < min_stock), so the row lane and the "need restock" count agree.
  it('needs restocking only below a positive minimum', () => {
    expect(stockLevel(0, 15).need).toBe(true)
    expect(stockLevel(9, 30).need).toBe(true)
    expect(stockLevel(30, 30).need).toBe(false)
  })

  it('handles a zero minimum: out of stock is shown, but no restock is asked', () => {
    expect(stockLevel(5, 0)).toEqual({ level: 'ok', fill: 1, need: false })
    expect(stockLevel(0, 0)).toEqual({ level: 'out', fill: 0, need: false })
  })
})
