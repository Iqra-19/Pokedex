import styles from './ErrorState.module.css'

interface Props {
  message: string
  onRetry?: () => void
  type?: 'error' | 'empty' | 'notFound'
}

function ErrorState({ message, onRetry, type = 'error' }: Props) {
  const emoji = type === 'empty' ? '🔍' : type === 'notFound' ? '❓' : '⚠️'

  return (
    <div className={styles.container}>
      <span className={styles.emoji}>{emoji}</span>
      <p className={styles.message}>{message}</p>
      {onRetry && (
        <button className={styles.retryBtn} onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorState
