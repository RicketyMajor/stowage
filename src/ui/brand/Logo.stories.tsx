import type { Meta, StoryObj } from '@storybook/react-vite'
import { Logo } from './Logo'

const meta = { title: 'Brand/Logo', component: Logo } satisfies Meta<typeof Logo>
export default meta
type Story = StoryObj<typeof meta>

export const OnSurface: Story = {}

export const OnRail: Story = {
  render: () => (
    <div style={{ background: 'var(--rail)', color: 'var(--rail-ink)', padding: 'var(--space-5)' }}>
      <Logo />
    </div>
  ),
}

export const SymbolSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--space-5)' }}>
      {['9px', '16px', '24px', '40px'].map((size) => (
        <span key={size} style={{ fontSize: size }}>
          <Logo variant="symbol" />
        </span>
      ))}
    </div>
  ),
}
