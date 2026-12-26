import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconBarcode, IconDots, IconDownload, IconPlus, IconUpload } from '@tabler/icons-react'
import { useState } from 'react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Badge } from '@/ui/Badge'
import { Button } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { clp, sampleProducts } from '@/ui/sampleProducts'
import { Segmented } from '@/ui/Segmented'
import { Select } from '@/ui/Select'
import { stockLevel } from '@/ui/stockLevel'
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
} from '@/ui/Table'
import { SearchField } from '@/ui/TextField'
import { AppLayout } from './AppLayout'
import { ThemeSelector } from './ThemeSelector'

const categories = [
  { id: 'all', label: 'All' },
  ...['Beverages', 'Janitorial', 'Packaging', 'Pantry', 'Safety'].map((c) => ({
    id: c.toLowerCase(),
    label: c,
  })),
]
const statuses = [
  { id: 'all', label: 'All', count: 42 },
  { id: 'below', label: 'Below minimum', count: 3 },
  { id: 'archived', label: 'Archived', count: 2 },
]

function Header({ empty }: { empty: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'end',
        justifyContent: 'space-between',
        gap: 'var(--space-4)',
        marginBlockEnd: 'var(--space-4)',
        flexWrap: 'wrap',
      }}
    >
      <div>
        <h1>Products</h1>
        {!empty && (
          <p
            style={{
              marginBlockStart: 'var(--space-1-5)',
              color: 'var(--ink-muted)',
              fontSize: 'var(--text-md)',
            }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>
              <b style={{ color: 'var(--ink)' }}>42</b> products
            </span>{' '}
            · <Badge variant="need">3 need restock</Badge> ·{' '}
            <span style={{ whiteSpace: 'nowrap' }}>
              inventory value <b style={{ color: 'var(--ink)' }}>{clp.format(31_406_900)}</b>
            </span>
          </p>
        )}
      </div>
      {/* An empty catalog keeps its one set of actions in the empty state below. */}
      {!empty && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <Button icon={<IconUpload size={16} aria-hidden />}>Import CSV</Button>
          <Button icon={<IconDownload size={16} aria-hidden />}>Export</Button>
          <Button variant="primary" icon={<IconPlus size={16} aria-hidden />} shortcut="N">
            New product
          </Button>
        </div>
      )}
    </div>
  )
}

function ProductsScreen() {
  const [status, setStatus] = useState('all')
  return (
    <>
      <Header empty={false} />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-2)',
          marginBlockEnd: 'var(--space-2-5)',
          flexWrap: 'wrap',
        }}
      >
        {/* space-between: Scan barcode sits at the far end, and starts its own line when the toolbar wraps. */}
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}
        >
          <div style={{ flex: '0 1 23.75rem' }}>
            <SearchField
              label="Search products"
              placeholder="Search name, SKU or barcode…"
              shortcut="/"
            />
          </div>
          <Select label="Category" inline items={categories} defaultValue="all" />
          <Segmented label="Status" options={statuses} value={status} onChange={setStatus} />
        </div>
        <Button icon={<IconBarcode size={16} aria-hidden />}>Scan barcode</Button>
      </div>
      <TableFrame>
        <AisleBand from="Black tea" to="Sunflower oil" summary="Rows 1–14 of 42 · sorted by name" />
        <Table aria-label="Products" onRowAction={() => {}}>
          <TableHeader>
            <Column isRowHeader>Product</Column>
            <Column>SKU</Column>
            <Column align="end">In stock</Column>
            <Column align="end">Min</Column>
            <Column>Unit</Column>
            <Column align="end">Avg cost</Column>
            <Column align="end">Value</Column>
            <Column>
              <span className="sr-only">Actions</span>
            </Column>
          </TableHeader>
          <TableBody items={sampleProducts}>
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
                  <Cell align="end">{clp.format(p.stock * p.avgCost)}</Cell>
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
    </>
  )
}

function EmptyProducts() {
  return (
    <>
      <Header empty />
      <EmptyState
        title="No products yet"
        action={
          <>
            <Button icon={<IconUpload size={16} aria-hidden />}>Import CSV</Button>
            <Button variant="primary" icon={<IconPlus size={16} aria-hidden />} shortcut="N">
              New product
            </Button>
          </>
        }
      >
        Add your first product or import a CSV with the ones you already keep.
      </EmptyState>
    </>
  )
}

function Screen({ empty }: { empty: boolean }) {
  const router = createMemoryRouter(
    [
      {
        path: '/app',
        element: <AppLayout foot={<ThemeSelector />} />,
        children: [{ path: 'products', element: empty ? <EmptyProducts /> : <ProductsScreen /> }],
      },
    ],
    { initialEntries: ['/app/products'] },
  )
  return <RouterProvider router={router} />
}

const meta = {
  title: 'Screens/Products',
  component: Screen,
  args: { empty: false },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Screen>
export default meta
type Story = StoryObj<typeof meta>

export const Catalog: Story = {}
export const Empty: Story = { args: { empty: true } }
