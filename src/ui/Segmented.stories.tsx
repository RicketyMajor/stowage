import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Segmented } from './Segmented'

const statuses = [
  { id: 'all', label: 'All', count: 42 },
  { id: 'below', label: 'Below minimum', count: 3 },
  { id: 'archived', label: 'Archived', count: 2 },
]

function Status() {
  const [value, setValue] = useState('all')
  return <Segmented label="Status" options={statuses} value={value} onChange={setValue} />
}

const meta = { title: 'UI/Segmented', component: Status } satisfies Meta<typeof Status>
export default meta
type Story = StoryObj<typeof meta>

export const StatusFilter: Story = {}
