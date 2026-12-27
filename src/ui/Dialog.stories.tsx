import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { Dialog, DialogTrigger } from './Dialog'
import { Kbd } from './Kbd'

const meta = {
  title: 'UI/Dialog',
  component: Dialog,
  args: {
    title: 'Archive product?',
    children: 'Canned tuna 170 g ×48 leaves the catalog. Its movements stay in the ledger.',
  },
} satisfies Meta<typeof Dialog>
export default meta
type Story = StoryObj<typeof meta>

export const Confirm: Story = {
  render: (args) => (
    <DialogTrigger>
      <Button>Archive</Button>
      <Dialog
        {...args}
        role="alertdialog"
        actions={(close) => (
          <>
            <Button variant="ghost" onPress={close}>
              Cancel
            </Button>
            <Button variant="primary" onPress={close}>
              Archive product
            </Button>
          </>
        )}
      />
    </DialogTrigger>
  ),
}

// A plain dialog: Escape or a click outside closes it (an alertdialog only closes from its buttons).
export const Informational: Story = {
  args: {
    title: 'Keyboard shortcuts',
    children: (
      <span style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <span>
          <Kbd>/</Kbd> Search products
        </span>
        <span>
          <Kbd>N</Kbd> New product
        </span>
      </span>
    ),
  },
  render: (args) => (
    <DialogTrigger>
      <Button>Shortcuts</Button>
      <Dialog {...args} actions={(close) => <Button onPress={close}>Close</Button>} />
    </DialogTrigger>
  ),
}
