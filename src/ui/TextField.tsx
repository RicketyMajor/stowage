import { IconSearch } from '@tabler/icons-react'
import {
  FieldError,
  Input,
  Label,
  SearchField as AriaSearchField,
  Text,
  TextField as AriaTextField,
  type SearchFieldProps as AriaSearchFieldProps,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components'
import { Kbd } from './Kbd'
import styles from './TextField.module.css'

export type TextFieldProps = Omit<AriaTextFieldProps, 'className' | 'children'> & {
  label: string
  description?: string
  errorMessage?: string
  placeholder?: string
}

export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  ...props
}: TextFieldProps) {
  return (
    <AriaTextField {...props} className={styles.field}>
      <Label className={styles.label}>{label}</Label>
      <Input className={styles.input} placeholder={placeholder} />
      {description && (
        <Text slot="description" className={styles.description}>
          {description}
        </Text>
      )}
      <FieldError className={styles.error}>{errorMessage}</FieldError>
    </AriaTextField>
  )
}

export type SearchFieldProps = Omit<AriaSearchFieldProps, 'className' | 'children'> & {
  label: string
  placeholder?: string
  shortcut?: string
}

// ponytail: the `/` shortcut is only a hint until the products screen wires it up (phase 3).
export function SearchField({ label, placeholder, shortcut, ...props }: SearchFieldProps) {
  return (
    <AriaSearchField {...props} aria-label={label} className={styles.search}>
      <IconSearch size={16} aria-hidden className={styles.searchIcon} />
      <Input className={styles.input} placeholder={placeholder} />
      {shortcut && <Kbd>{shortcut}</Kbd>}
    </AriaSearchField>
  )
}
