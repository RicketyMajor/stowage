import type { ReactNode } from 'react'
import { IconCheck, IconMinus } from '@tabler/icons-react'
import { CheckboxButton, CheckboxField, type CheckboxFieldProps } from 'react-aria-components'
import styles from './Checkbox.module.css'

export type CheckboxProps = Omit<CheckboxFieldProps, 'className' | 'children'> & {
  children?: ReactNode
}

export function Checkbox({ children, ...props }: CheckboxProps) {
  return (
    <CheckboxField {...props} className={styles.field}>
      <CheckboxButton className={styles.checkbox}>
        {({ isSelected, isIndeterminate }) => (
          <>
            <span className={styles.box} aria-hidden="true">
              {isIndeterminate ? (
                <IconMinus size={12} stroke={3} />
              ) : isSelected ? (
                <IconCheck size={12} stroke={3} />
              ) : null}
            </span>
            {children}
          </>
        )}
      </CheckboxButton>
    </CheckboxField>
  )
}
