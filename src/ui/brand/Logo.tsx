import styles from './Logo.module.css'

type LogoProps = { variant?: 'full' | 'symbol'; className?: string }

// Tiers: stacked boxes, the top one in beam orange. The wordmark is live text in Barlow Semi Condensed.
export function Logo({ variant = 'full', className }: LogoProps) {
  return (
    <span
      className={[styles.logo, className].filter(Boolean).join(' ')}
      role="img"
      aria-label="Stowage"
      translate="no"
    >
      <svg className={styles.symbol} viewBox="0 0 32 32" aria-hidden="true">
        <g fill="currentColor">
          <rect x="1" y="22" width="8.5" height="8" />
          <rect x="1" y="12" width="8.5" height="8" />
          <rect x="11.75" y="22" width="8.5" height="8" />
          <rect x="11.75" y="12" width="8.5" height="8" />
          <rect x="22.5" y="22" width="8.5" height="8" />
        </g>
        <rect className={styles.top} x="11.75" y="2" width="8.5" height="8" />
      </svg>
      {variant === 'full' && (
        <span className={styles.wordmark} aria-hidden="true">
          Stowage
        </span>
      )}
    </span>
  )
}
