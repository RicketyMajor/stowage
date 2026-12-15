import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { Dialog, DialogTrigger } from './Dialog'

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
