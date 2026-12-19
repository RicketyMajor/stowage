import type { Meta, StoryObj } from '@storybook/react-vite'
import { ThemeSelector } from './ThemeSelector'

const meta = {
  title: 'App/ThemeSelector',
  component: ThemeSelector,
  decorators: [
    (Story) => (
      <div
        style={{
          background: 'var(--rail)',
          padding: 'var(--space-4)',
          inlineSize: 'var(--rail-width)',
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ThemeSelector>
export default meta
type Story = StoryObj<typeof meta>

export const OnRail: Story = {}
