import type { ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import {
  Heading,
  Sheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
  SheetTrigger,
  type SheetOverlayProps,
} from 'react-aria-components'
import { Button } from './Button'
import styles from './SidePanel.module.css'

export { SheetTrigger as SidePanelTrigger }

export type SidePanelProps = Omit<SheetOverlayProps, 'className' | 'children' | 'position'> & {
  title: string
  side?: 'left' | 'right'
  children: ReactNode | ((close: () => void) => ReactNode)
}

// React Aria's Sheet: slides from the edge, swipe or Escape to close, focus trapped and restored.
export function SidePanel({ title, side = 'right', children, ...props }: SidePanelProps) {
  return (
    <SheetOverlay {...props} position={side} className={styles.overlay}>
      <SheetBackdrop className={styles.backdrop} />
      <Sheet className={styles.sheet}>
        <SheetContent className={styles.content}>
          {({ close }) => (
            <>
              <header className={styles.header}>
                <Heading slot="title" className={styles.title}>
                  {title}
                </Heading>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Close"
                  icon={<IconX size={16} aria-hidden />}
                  onPress={close}
                />
              </header>
              <div className={styles.body}>
                {typeof children === 'function' ? children(close) : children}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </SheetOverlay>
  )
}
