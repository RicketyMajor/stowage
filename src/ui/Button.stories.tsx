import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconBarcode, IconDots, IconPlus } from '@tabler/icons-react'
import { Fragment } from 'react'
import { Button } from './Button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Export' },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: 'New product',
    shortcut: 'N',
    icon: <IconPlus size={16} aria-hidden />,
  },
}
export const Secondary: Story = {}
export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Scan barcode', icon: <IconBarcode size={16} aria-hidden /> },
}
export const IconOnly: Story = {
  args: {
    variant: 'ghost',
    size: 'sm',
    children: undefined,
    'aria-label': 'More actions',
    icon: <IconDots size={16} aria-hidden />,
  },
}

export const States: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, max-content)',
        gap: 'var(--space-3)',
        alignItems: 'center',
      }}
    >
      {(['primary', 'secondary', 'ghost'] as const).map((variant) => (
        <Fragment key={variant}>
          <Button variant={variant}>Default</Button>
          <Button variant={variant} isDisabled>
            Disabled
          </Button>
          <Button variant={variant} isPending>
            Saving
          </Button>
          <Button variant={variant} size="sm">
            Small
          </Button>
        </Fragment>
      ))}
    </div>
  ),
}
