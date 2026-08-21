import { Search, X } from 'lucide-react'
import styles from './SearchBar.module.css'

interface Props {
  value: string
  onChange: (value: string) => void
  onClear: () => void
}

function SearchBar({ value, onChange, onClear }: Props) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      onClear()
    }
  }

  return (
    <div className={styles.wrapper}>
      <Search size={18} className={styles.icon} />
      <input
        type="text"
        className={styles.input}
        placeholder="Search Pokémon..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Search pokemon by name"
      />
      {value && (
        <button className={styles.clearBtn} onClick={onClear} aria-label="Clear search">
          <X size={16} />
        </button>
      )}
    </div>
  )
}

export default SearchBar
