import type { Meta, StoryObj } from '@storybook/react-vite'
import { Kbd } from './Kbd'

const meta = { title: 'UI/Kbd', component: Kbd, args: { children: 'N' } } satisfies Meta<typeof Kbd>
export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {}

export const InText: Story = {
  render: () => (
    <p>
      Press <Kbd>/</Kbd> to search, <Kbd>N</Kbd> for a new product or <Kbd>Ctrl K</Kbd> for
      commands.
    </p>
  ),
}
