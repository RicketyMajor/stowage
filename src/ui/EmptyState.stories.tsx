import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPlus, IconUpload } from '@tabler/icons-react'
import { Button } from './Button'
import { EmptyState } from './EmptyState'

const meta = {
  title: 'UI/EmptyState',
  component: EmptyState,
  args: {
    title: 'No products yet',
    children: 'Add your first product or import a CSV with the ones you already keep.',
  },
} satisfies Meta<typeof EmptyState>
export default meta
type Story = StoryObj<typeof meta>

export const EmptyCatalog: Story = {
  args: {
    action: (
      <>
        <Button icon={<IconUpload size={16} aria-hidden />}>Import CSV</Button>
        <Button variant="primary" icon={<IconPlus size={16} aria-hidden />} shortcut="N">
          New product
        </Button>
      </>
    ),
  },
}

export const NoResults: Story = {
  args: {
    title: 'Nothing on this shelf',
    children: 'No product matches “olive oil 5 L”. Check the spelling or clear the filters.',
  },
}
