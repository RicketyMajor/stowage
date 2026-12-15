import type { ReactNode } from 'react'
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  type DialogProps as AriaDialogProps,
} from 'react-aria-components'
import styles from './Dialog.module.css'

export { DialogTrigger }

export type DialogProps = Omit<AriaDialogProps, 'className' | 'children'> & {
  title: string
  children: ReactNode
  actions?: (close: () => void) => ReactNode
}

export function Dialog({ title, children, actions, role = 'dialog', ...props }: DialogProps) {
  return (
    <ModalOverlay isDismissable={role !== 'alertdialog'} className={styles.overlay}>
      <Modal className={styles.modal}>
        <AriaDialog {...props} role={role} className={styles.dialog}>
          {({ close }) => (
            <>
              <Heading slot="title" className={styles.title}>
                {title}
              </Heading>
              <div className={styles.body}>{children}</div>
              {actions && <div className={styles.actions}>{actions(close)}</div>}
            </>
          )}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}
