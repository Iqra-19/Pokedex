import { getTypeColor } from '../utils/typeColors'
import styles from './TypeFilter.module.css'

const TYPES = [
  'all', 'normal', 'fire', 'water', 'grass', 'electric',
  'psychic', 'ghost', 'ice', 'dragon', 'dark', 'fairy',
  'fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'steel'
]

interface Props {
  activeType: string
  onChange: (type: string) => void
}

function TypeFilter({ activeType, onChange }: Props) {
  return (
    <div className={styles.wrapper} role="group" aria-label="Filter by pokemon type">
      <div className={styles.scrollArea}>
        {TYPES.map((type) => {
          const isActive = activeType === type
          const color = type === 'all' ? '#888' : getTypeColor(type)
          return (
            <button
              key={type}
              className={`${styles.btn} ${isActive ? styles.active : ''}`}
              onClick={() => onChange(type)}
              style={isActive ? { backgroundColor: color, borderColor: color, color: '#fff' } : { borderColor: color, color: color }}
              aria-pressed={isActive}
            >
              {type}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default TypeFilter
