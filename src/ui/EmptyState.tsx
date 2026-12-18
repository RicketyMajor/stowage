import type { ReactNode } from 'react'
import styles from './EmptyState.module.css'

export type EmptyStateProps = { title: string; children?: ReactNode; action?: ReactNode }

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <RackIllustration />
      <h2 className={styles.title}>{title}</h2>
      {children && <p className={styles.body}>{children}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}

// An isometric rack holding boxes in the Tiers arrangement, the top box in beam orange. Painter's order: floor,
// back frame and decks, boxes back to front, then the front upright and beams.
function RackIllustration() {
  return (
    <svg className={styles.art} viewBox="-49 -92 145 167" aria-hidden="true">
      <path className={styles.floor} d="M-2.3 -9.1 92.3 45.5 49.5 70.2 -45.0 15.6Z" />
      <path className={styles.line} d="M0.0 0.0 0.0 -88.4" />
      <path className={styles.line} d="M74.3 42.9 74.3 -45.5" />
      <path className={styles.line} d="M-24.8 14.3 -24.8 -74.1" />
      <path className={styles.deck} d="M0.0 -5.2 74.3 37.7 49.5 52.0 -24.8 9.1Z" />
      <path className={styles.deck} d="M0.0 -37.7 74.3 5.2 49.5 19.5 -24.8 -23.4Z" />
      <path className={styles.line} d="M0.0 -88.4 74.3 -45.5" />
      <path className={styles.line} d="M0.0 -88.4 -24.8 -74.1" />
      <path className={styles.face} d="M0.7 -23.8 19.8 -12.7 0.7 -1.7 -18.5 -12.7Z" />
      <path className={styles.face} d="M-18.5 9.4 0.7 20.4 0.7 -1.7 -18.5 -12.7Z" />
      <path className={styles.shade} d="M19.8 9.4 0.7 20.4 0.7 -1.7 19.8 -12.7Z" />
      <path className={styles.face} d="M24.8 -9.9 43.9 1.2 24.8 12.2 5.6 1.2Z" />
      <path className={styles.face} d="M5.6 23.3 24.8 34.3 24.8 12.2 5.6 1.2Z" />
      <path className={styles.shade} d="M43.9 23.3 24.8 34.3 24.8 12.2 43.9 1.2Z" />
      <path className={styles.face} d="M48.9 4.0 68.0 15.1 48.9 26.1 29.7 15.1Z" />
      <path className={styles.face} d="M29.7 37.2 48.9 48.2 48.9 26.1 29.7 15.1Z" />
      <path className={styles.shade} d="M68.0 37.2 48.9 48.2 48.9 26.1 68.0 15.1Z" />
      <path className={styles.face} d="M0.7 -56.3 19.8 -45.2 0.7 -34.2 -18.5 -45.2Z" />
      <path className={styles.face} d="M-18.5 -23.1 0.7 -12.1 0.7 -34.2 -18.5 -45.2Z" />
      <path className={styles.shade} d="M19.8 -23.1 0.7 -12.1 0.7 -34.2 19.8 -45.2Z" />
      <path className={styles.face} d="M24.8 -42.4 43.9 -31.3 24.8 -20.3 5.6 -31.3Z" />
      <path className={styles.face} d="M5.6 -9.2 24.8 1.8 24.8 -20.3 5.6 -31.3Z" />
      <path className={styles.shade} d="M43.9 -9.2 24.8 1.8 24.8 -20.3 43.9 -31.3Z" />
      <path className={styles.accent} d="M24.8 -64.5 43.9 -53.4 24.8 -42.4 5.6 -53.4Z" />
      <path className={styles.accent} d="M5.6 -31.3 24.8 -20.3 24.8 -42.4 5.6 -53.4Z" />
      <path className={styles.accentShade} d="M43.9 -31.3 24.8 -20.3 24.8 -42.4 43.9 -53.4Z" />
      <path className={styles.line} d="M49.5 57.2 49.5 -31.2" />
      <path className={styles.line} d="M-24.8 -74.1 49.5 -31.2" />
      <path className={styles.line} d="M74.3 -45.5 49.5 -31.2" />
      <path className={styles.beam} d="M-24.8 9.1 49.5 52.0" />
      <path className={styles.beam} d="M-24.8 -23.4 49.5 19.5" />
    </svg>
  )
}
