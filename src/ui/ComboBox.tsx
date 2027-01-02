import { IconCheck, IconChevronDown } from '@tabler/icons-react'
import { useMemo } from 'react'
import {
  Button,
  ComboBox as AriaComboBox,
  FieldError,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Text,
  useFilter,
} from 'react-aria-components'
import field from './TextField.module.css'
import list from './Select.module.css'
import styles from './ComboBox.module.css'

type Item = { id: string; label: string }

export type ComboBoxProps = {
  label: string
  items: readonly Item[]
  selectedKey: string | null
  onSelectionChange: (id: string | null) => void
  description?: string
  errorMessage?: string
  isRequired?: boolean
  isDisabled?: boolean
  name?: string
}

export function ComboBox({
  label,
  items,
  selectedKey,
  onSelectionChange,
  description,
  errorMessage,
  ...props
}: ComboBoxProps) {
  const { contains } = useFilter({ sensitivity: 'base' })
  // React Aria filters on each option's text only; the map lets "es-cl" also find "Spanish (Chile)".
  const idByLabel = useMemo(() => new Map(items.map((item) => [item.label, item.id])), [items])

  return (
    <AriaComboBox
      {...props}
      defaultItems={items}
      value={selectedKey}
      onChange={(key) => onSelectionChange(key == null ? null : String(key))}
      defaultFilter={(text, input) =>
        contains(text, input) || contains(idByLabel.get(text) ?? '', input)
      }
      isInvalid={Boolean(errorMessage)}
      className={styles.combobox}
    >
      <Label className={field.label}>{label}</Label>
      <Group className={styles.group}>
        <Input className={field.input} />
        <Button className={styles.button}>
          <IconChevronDown size={14} aria-hidden />
        </Button>
      </Group>
      {description && (
        <Text slot="description" className={field.description}>
          {description}
        </Text>
      )}
      <FieldError className={field.error}>{errorMessage}</FieldError>
      <Popover className={list.popover} offset={4}>
        <ListBox<Item> className={list.listbox}>
          {(item) => (
            <ListBoxItem className={list.option} textValue={item.label}>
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
    </AriaComboBox>
  )
}
