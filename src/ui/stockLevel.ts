export type StockLevel = 'out' | 'below' | 'ok'

// The ramp spans 0..2×min, so the minimum sits at its middle (the tick). Below the minimum means strictly less.
export function stockLevel(stock: number, min: number): { level: StockLevel; fill: number } {
  const level: StockLevel = stock <= 0 ? 'out' : stock < min ? 'below' : 'ok'
  const fill = min > 0 ? Math.min(Math.max(stock, 0) / (2 * min), 1) : stock > 0 ? 1 : 0
  return { level, fill }
}
