export type StockLevel = 'out' | 'below' | 'ok'

// The ramp spans 0..2×min, so the minimum sits at its middle (the tick). Below the minimum means strictly less.
// need is the database's low-stock rule (stock < min_stock): a zero minimum shows "out of stock" but asks no restock.
export function stockLevel(
  stock: number,
  min: number,
): { level: StockLevel; fill: number; need: boolean } {
  const level: StockLevel = stock <= 0 ? 'out' : stock < min ? 'below' : 'ok'
  const fill = min > 0 ? Math.min(Math.max(stock, 0) / (2 * min), 1) : stock > 0 ? 1 : 0
  return { level, fill, need: stock < min }
}
