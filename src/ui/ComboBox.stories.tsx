import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import { currencyOptions, localeOptions } from '@/lib/format'
import { ComboBox, type ComboBoxProps } from './ComboBox'

// Controlled, the way the forms use it. The spy stays in args: the Actions panel only logs those.
function Controlled(args: ComboBoxProps) {
  const [selectedKey, setSelectedKey] = useState(args.selectedKey)
  return (
    <div style={{ inlineSize: '20rem' }}>
      <ComboBox
        {...args}
        selectedKey={selectedKey}
        onSelectionChange={(id) => {
          setSelectedKey(id)
          args.onSelectionChange(id)
        }}
      />
    </div>
  )
}

const meta = {
  title: 'UI/ComboBox',
  component: ComboBox,
  args: {
    label: 'Currency',
    items: currencyOptions(),
    selectedKey: 'CLP',
    onSelectionChange: fn(),
  },
  render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof ComboBox>
export default meta
type Story = StoryObj<typeof meta>

export const Currency: Story = {}
export const Locale: Story = {
  args: {
    label: 'Region',
    items: localeOptions,
    selectedKey: 'es-CL',
    description: 'Sets how numbers, money and dates read.',
  },
}
export const Empty: Story = { args: { selectedKey: null, isRequired: true } }
export const Invalid: Story = { args: { selectedKey: null, errorMessage: 'Choose a currency.' } }
export const Disabled: Story = { args: { isDisabled: true } }
