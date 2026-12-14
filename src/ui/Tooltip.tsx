import type { ReactNode } from 'react'
import {
  OverlayArrow,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components'
import styles from './Tooltip.module.css'

export function TooltipTrigger(props: TooltipTriggerComponentProps) {
  return <AriaTooltipTrigger delay={500} closeDelay={0} {...props} />
}

export type TooltipProps = Omit<AriaTooltipProps, 'className' | 'children'> & {
  children: ReactNode
}

export function Tooltip({ children, ...props }: TooltipProps) {
  return (
    <AriaTooltip offset={8} {...props} className={styles.tooltip}>
      <OverlayArrow className={styles.arrow}>
        <svg width={8} height={8} viewBox="0 0 8 8" aria-hidden="true">
          <path d="M0 0 L4 4 L8 0" />
        </svg>
      </OverlayArrow>
      {children}
    </AriaTooltip>
  )
}
