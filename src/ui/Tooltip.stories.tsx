import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconBarcode } from '@tabler/icons-react'
import { Button } from './Button'
import { Tooltip, TooltipTrigger } from './Tooltip'

const meta = {
  title: 'UI/Tooltip',
  component: Tooltip,
  args: { children: 'Scan barcode' },
} satisfies Meta<typeof Tooltip>
export default meta
type Story = StoryObj<typeof meta>

export const OnIconButton: Story = {
  render: (args) => (
    <div style={{ padding: 'var(--space-12)' }}>
      <TooltipTrigger defaultOpen>
        <Button
          variant="ghost"
          aria-label="Scan barcode"
          icon={<IconBarcode size={16} aria-hidden />}
        />
        <Tooltip {...args} />
      </TooltipTrigger>
    </div>
  ),
}
