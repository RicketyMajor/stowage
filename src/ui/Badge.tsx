import type { ReactNode } from 'react'
import styles from './Badge.module.css'

export type BadgeProps = {
  variant?: 'neutral' | 'need' | 'critical' | 'outline'
  children: ReactNode
}

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span className={styles.badge} data-variant={variant}>
      {children}
    </span>
  )
}
