import type { ReactNode } from 'react'
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components'
import { Tooltip, TooltipTrigger } from './Tooltip'
import styles from './Segmented.module.css'

export type SegmentedOption = { id: string; label: string; icon?: ReactNode; count?: number }

export type SegmentedProps = {
  label: string
  options: readonly SegmentedOption[]
  value: string
  onChange: (value: string) => void
  iconOnly?: boolean
  tone?: 'surface' | 'rail'
}

export function Segmented({
  label,
  options,
  value,
  onChange,
  iconOnly = false,
  tone = 'surface',
}: SegmentedProps) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys) => {
        const [next] = keys
        if (next !== undefined) onChange(String(next))
      }}
      className={styles.group}
      data-tone={tone}
    >
      {options.map((option) => {
        const button = (
          <ToggleButton
            key={option.id}
            id={option.id}
            aria-label={iconOnly ? option.label : undefined}
            className={styles.option}
          >
            {option.icon}
            {!iconOnly && option.label}
            {option.count !== undefined && <span className={styles.count}>{option.count}</span>}
          </ToggleButton>
        )
        return iconOnly ? (
          <TooltipTrigger key={option.id}>
            {button}
            <Tooltip>{option.label}</Tooltip>
          </TooltipTrigger>
        ) : (
          button
        )
      })}
    </ToggleButtonGroup>
  )
}
