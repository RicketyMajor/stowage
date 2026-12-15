import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { SidePanel, SidePanelTrigger } from './SidePanel'
import { TextField } from './TextField'

const meta = {
  title: 'UI/SidePanel',
  component: SidePanel,
  args: { title: 'Edit product', children: null },
} satisfies Meta<typeof SidePanel>
export default meta
type Story = StoryObj<typeof meta>

export const EditProduct: Story = {
  render: (args) => (
    <SidePanelTrigger>
      <Button>Edit product</Button>
      <SidePanel {...args}>
        {(close) => (
          <>
            <TextField label="Product name" defaultValue="Canned tuna 170 g ×48" />
            <TextField label="SKU" defaultValue="TUN-170-48" />
            <TextField label="Minimum stock" defaultValue="25" inputMode="numeric" />
            <div style={{ display: 'flex', justifyContent: 'end', gap: 'var(--space-2)' }}>
              <Button variant="ghost" onPress={close}>
                Cancel
              </Button>
              <Button variant="primary" onPress={close}>
                Save
              </Button>
            </div>
          </>
        )}
      </SidePanel>
    </SidePanelTrigger>
  ),
}

export const FromTheLeft: Story = {
  ...EditProduct,
  args: { title: 'Filters', side: 'left', children: null },
}
