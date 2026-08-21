import { Heart } from 'lucide-react'
import type { Pokemon } from '../types/pokemon'
import { getTypeColor, getTypeBg } from '../utils/typeColors'
import styles from './PokemonCard.module.css'

interface Props {
  pokemon: Pokemon
  isFavorite: boolean
  onFavorite: (id: number) => void
  onClick: (pokemon: Pokemon) => void
}

function PokemonCard({ pokemon, isFavorite, onFavorite, onClick }: Props) {
  const primaryType = pokemon.types[0].type.name
  const image = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default

  function handleFavoriteClick(e: React.MouseEvent) {
    e.stopPropagation()
    onFavorite(pokemon.id)
  }

  return (
    <div
      className={styles.card}
      onClick={() => onClick(pokemon)}
      style={{ borderTop: `4px solid ${getTypeColor(primaryType)}`, background: `linear-gradient(135deg, var(--surface) 60%, ${getTypeBg(primaryType)})` }}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(pokemon)}
      role="button"
      aria-label={`View ${pokemon.name} details`}
    >
      <button
        className={`${styles.favoriteBtn} ${isFavorite ? styles.active : ''}`}
        onClick={handleFavoriteClick}
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>

      <span className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</span>

      <div className={styles.imageWrapper}>
        <img
          src={image}
          alt={pokemon.name}
          className={styles.image}
          loading="lazy"
        />
      </div>

      <div className={styles.info}>
        <h3 className={styles.name}>{pokemon.name}</h3>
        <div className={styles.types}>
          {pokemon.types.map(({ type }) => (
            <span
              key={type.name}
              className={styles.typeBadge}
              style={{ backgroundColor: getTypeColor(type.name) }}
            >
              {type.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PokemonCard
