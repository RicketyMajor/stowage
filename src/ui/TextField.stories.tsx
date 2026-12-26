import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField, TextField } from './TextField'

const meta = {
  title: 'UI/TextField',
  component: TextField,
  args: { label: 'Product name', placeholder: 'Canned tuna 170 g ×48' },
} satisfies Meta<typeof TextField>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithDescription: Story = {
  args: { label: 'SKU', description: 'Printed on the rack label. Letters, numbers and dashes.' },
}
export const Invalid: Story = { args: { isInvalid: true, errorMessage: 'Enter a product name.' } }
export const Disabled: Story = { args: { isDisabled: true, defaultValue: 'Archived product' } }

export const Search: Story = {
  render: () => (
    <div style={{ inlineSize: '23.75rem' }}>
      <SearchField
        label="Search products"
        placeholder="Search name, SKU or barcode…"
        shortcut="/"
      />
    </div>
  ),
}
