import { IconAlertTriangle, IconCircleCheck, IconInfoCircle, IconX } from '@tabler/icons-react'
import {
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as AriaToastContent,
  UNSTABLE_ToastRegion as AriaToastRegion,
} from 'react-aria-components'
import { Button } from './Button'
import { toasts } from './toasts'
import styles from './Toast.module.css'

const icons = { info: IconInfoCircle, success: IconCircleCheck, critical: IconAlertTriangle }

export function ToastRegion() {
  return (
    <AriaToastRegion queue={toasts} className={styles.region}>
      {({ toast }) => {
        const tone = toast.content.tone ?? 'info'
        const Icon = icons[tone]
        return (
          <AriaToast
            toast={toast}
            className={styles.toast}
            data-tone={tone}
            style={{ viewTransitionName: toast.key }}
          >
            <Icon size={18} aria-hidden className={styles.icon} />
            <AriaToastContent className={styles.content}>
              <Text slot="title" className={styles.title}>
                {toast.content.title}
              </Text>
              {toast.content.description && (
                <Text slot="description" className={styles.description}>
                  {toast.content.description}
                </Text>
              )}
            </AriaToastContent>
            <Button
              slot="close"
              variant="ghost"
              size="sm"
              aria-label="Close"
              icon={<IconX size={14} aria-hidden />}
            />
          </AriaToast>
        )
      }}
    </AriaToastRegion>
  )
}
