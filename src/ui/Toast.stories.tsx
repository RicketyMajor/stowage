import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from './Button'
import { ToastRegion } from './Toast'
import { toasts } from './toasts'

const meta = { title: 'UI/Toast', component: ToastRegion } satisfies Meta<typeof ToastRegion>
export default meta
type Story = StoryObj<typeof meta>

export const Tones: Story = {
  render: () => (
    <>
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <Button
          onPress={() =>
            toasts.add(
              { title: 'Export ready', description: 'products-2026-12-04.csv' },
              { timeout: 5000 },
            )
          }
        >
          Info
        </Button>
        <Button
          onPress={() =>
            toasts.add(
              {
                title: 'Movement recorded',
                description: '+24 box · Canned tuna 170 g ×48',
                tone: 'success',
              },
              { timeout: 5000 },
            )
          }
        >
          Success
        </Button>
        <Button
          onPress={() =>
            toasts.add({
              title: 'Stock cannot go below zero',
              description: 'Nitrile gloves M ×100 has 0 box.',
              tone: 'critical',
            })
          }
        >
          Critical
        </Button>
      </div>
      <ToastRegion />
    </>
  ),
}
