import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton } from './Skeleton'

const meta = {
  title: 'UI/Skeleton',
  component: Skeleton,
  args: { rows: 8 },
} satisfies Meta<typeof Skeleton>
export default meta
type Story = StoryObj<typeof meta>

export const LoadingTable: Story = {
  render: (args) => (
    <section aria-busy="true" style={{ background: 'var(--surface)' }}>
      <p className="sr-only">Loading products…</p>
      <Skeleton {...args} />
    </section>
  ),
}
