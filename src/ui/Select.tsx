import { IconCheck, IconChevronDown } from '@tabler/icons-react'
import {
  Button,
  FieldError,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  Text,
  type SelectProps as AriaSelectProps,
} from 'react-aria-components'
import field from './TextField.module.css'
import styles from './Select.module.css'

export type SelectOption = { id: string; label: string }

export type SelectProps = Omit<AriaSelectProps<SelectOption>, 'className' | 'children'> & {
  label: string
  items: readonly SelectOption[]
  inline?: boolean
  description?: string
  errorMessage?: string
}

export function Select({
  label,
  items,
  inline = false,
  description,
  errorMessage,
  ...props
}: SelectProps) {
  return (
    <AriaSelect {...props} className={styles.select}>
      <Label className={inline ? 'sr-only' : field.label}>{label}</Label>
      <Button className={styles.trigger}>
        {/* Inline: the prefix lives in the value, which names the button, so the name contains the visible text. */}
        <SelectValue className={styles.value}>
          {inline
            ? ({ isPlaceholder, selectedText, defaultChildren }) => (
                <>
                  {label}: {isPlaceholder ? defaultChildren : selectedText}
                </>
              )
            : undefined}
        </SelectValue>
        <IconChevronDown size={14} aria-hidden />
      </Button>
      {description && (
        <Text slot="description" className={field.description}>
          {description}
        </Text>
      )}
      <FieldError className={field.error}>{errorMessage}</FieldError>
      <Popover className={styles.popover} offset={4}>
        <ListBox items={items} className={styles.listbox}>
          {(item) => (
            <ListBoxItem className={styles.option} textValue={item.label}>
              {({ isSelected }) => (
                <>
                  {item.label}
                  {isSelected && <IconCheck size={14} aria-hidden />}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  )
}
