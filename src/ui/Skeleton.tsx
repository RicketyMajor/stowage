import styles from './Skeleton.module.css'

// Decorative: the region that is loading carries aria-busy and a text alternative.
export function Skeleton({ rows = 1 }: { rows?: number }) {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className={styles.row} />
      ))}
    </div>
  )
}
