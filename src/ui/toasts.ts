import { flushSync } from 'react-dom'
import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components'

export type ToastContent = {
  title: string
  description?: string
  tone?: 'info' | 'success' | 'critical'
}

// One queue for the app. Where the browser has view transitions (and motion is welcome), toasts fade in and out.
export const toasts = new ToastQueue<ToastContent>({
  maxVisibleToasts: 3,
  wrapUpdate(update) {
    if (
      'startViewTransition' in document &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => flushSync(update))
    } else {
      update()
    }
  },
})
