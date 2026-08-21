import styles from './SkeletonCard.module.css'

function SkeletonCard() {
  return (
    <div className={styles.card}>
      <div className={styles.image} />
      <div className={styles.body}>
        <div className={styles.id} />
        <div className={styles.name} />
        <div className={styles.types}>
          <div className={styles.badge} />
          <div className={styles.badge} />
        </div>
      </div>
    </div>
  )
}

export default SkeletonCard
