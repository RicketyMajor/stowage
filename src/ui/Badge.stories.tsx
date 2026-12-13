import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './Badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'Archived' },
} satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
      <Badge variant="need">Below min</Badge>
      <Badge variant="critical">Out of stock</Badge>
      <Badge>Archived</Badge>
      <span
        style={{
          background: 'var(--rail)',
          color: 'var(--rail-ink-muted)',
          padding: 'var(--space-2)',
        }}
      >
        <Badge variant="outline">Demo company</Badge>
      </span>
    </div>
  ),
}
