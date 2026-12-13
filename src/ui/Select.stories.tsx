import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select } from './Select'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'beverages', label: 'Beverages' },
  { id: 'janitorial', label: 'Janitorial' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'pantry', label: 'Pantry' },
  { id: 'safety', label: 'Safety' },
]

const meta = {
  title: 'UI/Select',
  component: Select,
  args: { label: 'Category', items: categories, defaultValue: 'all' },
} satisfies Meta<typeof Select>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Inline: Story = { args: { inline: true } }
export const Placeholder: Story = {
  args: { defaultValue: undefined, placeholder: 'Choose a category' },
}
export const Invalid: Story = {
  args: { defaultValue: undefined, isInvalid: true, errorMessage: 'Choose a category.' },
}
export const Disabled: Story = { args: { isDisabled: true } }
