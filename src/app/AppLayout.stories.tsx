import type { Meta, StoryObj } from '@storybook/react-vite'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { AppLayout } from './AppLayout'
import { modules } from './modules'
import { Placeholder } from './Placeholder'

function LayoutAt({ path }: { path: string }) {
  const router = createMemoryRouter(
    [
      {
        path: '/app',
        element: <AppLayout />,
        children: modules.map(({ path: p, label }) =>
          p
            ? { path: p, element: <Placeholder label={label} /> }
            : { index: true, element: <Placeholder label={label} /> },
        ),
      },
    ],
    { initialEntries: [path] },
  )
  return <RouterProvider router={router} />
}

const meta = {
  title: 'App/Layout',
  component: LayoutAt,
  args: { path: '/app/stock' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof LayoutAt>
export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {}
