import type { ReactNode } from 'react'
import { IconArrowDown, IconArrowUp } from '@tabler/icons-react'
import {
  Cell as AriaCell,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody,
  TableHeader,
  type CellProps as AriaCellProps,
  type ColumnProps as AriaColumnProps,
  type RowProps as AriaRowProps,
  type TableProps as AriaTableProps,
} from 'react-aria-components'
import { stockLevel } from './stockLevel'
import styles from './Table.module.css'

type Align = 'start' | 'end'

export function Table(props: Omit<AriaTableProps, 'className'>) {
  return <AriaTable {...props} className={styles.table} />
}

export { TableBody, TableHeader }

export type ColumnProps = Omit<AriaColumnProps, 'className' | 'children'> & {
  align?: Align
  children?: ReactNode
}

export function Column({ align = 'start', children, ...props }: ColumnProps) {
  return (
    <AriaColumn {...props} className={styles.column} data-align={align}>
      {({ allowsSorting, sortDirection }) => (
        <span className={styles.columnLabel}>
          {children}
          {allowsSorting &&
            sortDirection &&
            (sortDirection === 'ascending' ? (
              <IconArrowUp size={12} aria-hidden />
            ) : (
              <IconArrowDown size={12} aria-hidden />
            ))}
        </span>
      )}
    </AriaColumn>
  )
}

export type RowProps<T extends object> = Omit<AriaRowProps<T>, 'className'> & { need?: boolean }

export function Row<T extends object>({ need = false, ...props }: RowProps<T>) {
  return <AriaRow {...props} className={styles.row} data-need={need || undefined} />
}

export type CellProps = Omit<AriaCellProps, 'className'> & { align?: Align }

export function Cell({ align = 'start', ...props }: CellProps) {
  return <AriaCell {...props} className={styles.cell} data-align={align} />
}

// A category's zone colour, as a small square before the product name.
export function ZoneSwatch({ zone }: { zone: number }) {
  return (
    <i className={styles.zone} style={{ background: `var(--zone-${zone})` }} aria-hidden="true" />
  )
}

// Every SKU reads as a rack label: condensed code in a box with a beam-orange underline.
export function SkuLabel({ children }: { children: string }) {
  return (
    <span className={styles.sku} translate="no">
      {children}
    </span>
  )
}

export function StockRamp({ stock, min }: { stock: number; min: number }) {
  const { level, fill } = stockLevel(stock, min)
  return (
    <span className={styles.stock} data-level={level}>
      <span className={styles.qty}>{stock}</span>
      <span className={styles.ramp} aria-hidden="true">
        <span className={styles.rampFill} style={{ inlineSize: `${fill * 100}%` }} />
      </span>
    </span>
  )
}

// Holds the aisle band and the table. On narrow screens they scroll sideways together inside it, the band as wide as
// the rows, instead of the whole page scrolling. ponytail: the stacked mobile list comes with real data (phase 3).
export function TableFrame({ children }: { children: ReactNode }) {
  return <div className={styles.frame}>{children}</div>
}

// The aisle sign over the table: first and last product in view, like the guide words of a dictionary.
// ponytail: names the page's first and last rows; following the scroll position comes with real data (phase 3).
export function AisleBand({ from, to, summary }: { from: string; to: string; summary: string }) {
  return (
    <p className={styles.aisle}>
      <span>Aisle</span>
      <span>{from}</span>
      <span className={styles.aisleMuted} aria-hidden="true">
        →
      </span>
      <span className="sr-only">to</span>
      <span>{to}</span>
      <span className={`${styles.aisleMuted} ${styles.aisleSummary}`}>{summary}</span>
    </p>
  )
}
