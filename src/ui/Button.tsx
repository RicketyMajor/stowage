import type { ReactNode } from 'react'
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components'
import { Kbd } from './Kbd'
import styles from './Button.module.css'

export type ButtonProps = Omit<AriaButtonProps, 'className' | 'children'> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'md' | 'sm'
  icon?: ReactNode
  shortcut?: string
  children?: ReactNode
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  shortcut,
  children,
  isPending,
  ...props
}: ButtonProps) {
  return (
    <AriaButton
      {...props}
      isPending={isPending}
      className={styles.button}
      data-variant={variant}
      data-size={size}
      // Set here, not with :has(> svg:only-child) in CSS: :only-child ignores a bare text label.
      data-icon-only={(children == null && !shortcut) || undefined}
    >
      {isPending ? <span className={styles.spinner} aria-hidden="true" /> : icon}
      {children}
      {shortcut && <Kbd>{shortcut}</Kbd>}
    </AriaButton>
  )
}
