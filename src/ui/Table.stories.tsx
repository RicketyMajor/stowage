import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconDots } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Key, SortDescriptor } from 'react-aria-components'
import { fn } from 'storybook/test'
import { Badge } from './Badge'
import { Button } from './Button'
import { clp, sampleProducts, type SampleProduct } from './sampleProducts'
import { stockLevel } from './stockLevel'
import {
  AisleBand,
  Cell,
  Column,
  Row,
  SkuLabel,
  StockRamp,
  Table,
  TableBody,
  TableFrame,
  TableHeader,
  ZoneSwatch,
} from './Table'

const meta = { title: 'UI/Table', component: Table } satisfies Meta<typeof Table>
export default meta
type Story = StoryObj<typeof meta>

const value = (p: SampleProduct) => p.stock * p.avgCost
const sorters: Record<string, (a: SampleProduct, b: SampleProduct) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  stock: (a, b) => a.stock - b.stock,
  value: (a, b) => value(a) - value(b),
}

function ProductsTable({ onRowAction }: { onRowAction: (key: Key) => void }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' })
  const rows = useMemo(() => {
    const sorted = [...sampleProducts].sort(sorters[String(sort.column)])
    return sort.direction === 'descending' ? sorted.reverse() : sorted
  }, [sort])
  return (
    <TableFrame>
      <AisleBand
        from={rows[0]!.name}
        to={rows.at(-1)!.name}
        summary={`Rows 1–${rows.length} of 42 · sorted by ${String(sort.column)}`}
      />
      <Table
        aria-label="Products"
        sortDescriptor={sort}
        onSortChange={setSort}
        onRowAction={onRowAction}
      >
        <TableHeader>
          <Column id="name" isRowHeader allowsSorting>
            Product
          </Column>
          <Column id="sku">SKU</Column>
          <Column id="stock" allowsSorting align="end">
            In stock
          </Column>
          <Column id="min" align="end">
            Min
          </Column>
          <Column id="unit">Unit</Column>
          <Column id="cost" align="end">
            Avg cost
          </Column>
          <Column id="value" allowsSorting align="end">
            Value
          </Column>
          <Column id="actions">
            <span className="sr-only">Actions</span>
          </Column>
        </TableHeader>
        <TableBody items={rows}>
          {(p) => {
            const { level, need } = stockLevel(p.stock, p.min)
            return (
              <Row id={p.id} need={need}>
                <Cell>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 'var(--space-1-5)',
                    }}
                  >
                    <ZoneSwatch zone={p.zone} />
                    {p.name}
                    <span style={{ color: 'var(--ink-muted)', fontSize: 'var(--text-sm)' }}>
                      {p.category}
                    </span>
                    {level === 'below' && <Badge variant="need">Below min</Badge>}
                    {level === 'out' && <Badge variant="critical">Out of stock</Badge>}
                  </span>
                </Cell>
                <Cell>
                  <SkuLabel>{p.sku}</SkuLabel>
                </Cell>
                <Cell align="end">
                  <StockRamp stock={p.stock} min={p.min} />
                </Cell>
                <Cell align="end">{p.min}</Cell>
                <Cell>{p.unit}</Cell>
                <Cell align="end">{clp.format(p.avgCost)}</Cell>
                <Cell align="end">{clp.format(value(p))}</Cell>
                <Cell>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Actions for ${p.name}`}
                    icon={<IconDots size={16} aria-hidden />}
                  />
                </Cell>
              </Row>
            )
          }}
        </TableBody>
      </Table>
    </TableFrame>
  )
}

// The spy goes in args: Storybook's Actions panel only logs spies it receives there.
export const Products: Story = {
  args: { onRowAction: fn() },
  render: ({ onRowAction }) => <ProductsTable onRowAction={onRowAction!} />,
}
