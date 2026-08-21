import { useEffect } from 'react'
import { X, Heart } from 'lucide-react'
import type { Pokemon } from '../types/pokemon'
import { getTypeColor } from '../utils/typeColors'
import styles from './PokemonModal.module.css'

interface Props {
  pokemon: Pokemon | null
  onClose: () => void
  isFavorite: boolean
  onFavorite: (id: number) => void
}

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

function PokemonModal({ pokemon, onClose, isFavorite, onFavorite }: Props) {
  useEffect(() => {
    if (!pokemon) return

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [pokemon, onClose])

  if (!pokemon) return null

  const image = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default
  const primaryType = pokemon.types[0].type.name
  const primaryColor = getTypeColor(primaryType)

  const displayedMoves = pokemon.moves.slice(0, 8)

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label={`${pokemon.name} details`}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header} style={{ background: `linear-gradient(135deg, ${primaryColor}33, ${primaryColor}11)` }}>
          <div className={styles.headerActions}>
            <button
              className={`${styles.favoriteBtn} ${isFavorite ? styles.favoriteActive : ''}`}
              onClick={() => onFavorite(pokemon.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <span className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</span>
          <img src={image} alt={pokemon.name} className={styles.image} />
          <h2 className={styles.name}>{pokemon.name}</h2>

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

        <div className={styles.body}>
          <div className={styles.basicInfo}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Height</span>
              <span className={styles.infoValue}>{(pokemon.height / 10).toFixed(1)} m</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Weight</span>
              <span className={styles.infoValue}>{(pokemon.weight / 10).toFixed(1)} kg</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Base XP</span>
              <span className={styles.infoValue}>{pokemon.base_experience ?? '—'}</span>
            </div>
          </div>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Abilities</h3>
            <div className={styles.abilities}>
              {pokemon.abilities.map(({ ability, is_hidden }) => (
                <span key={ability.name} className={`${styles.abilityBadge} ${is_hidden ? styles.hidden : ''}`}>
                  {ability.name}
                  {is_hidden && <em> (hidden)</em>}
                </span>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Base Stats</h3>
            <div className={styles.stats}>
              {pokemon.stats.map(({ stat, base_stat }) => (
                <div key={stat.name} className={styles.statRow}>
                  <span className={styles.statName}>{STAT_LABELS[stat.name] ?? stat.name}</span>
                  <span className={styles.statValue}>{base_stat}</span>
                  <div className={styles.statBarBg}>
                    <div
                      className={styles.statBar}
                      style={{
                        width: `${Math.min((base_stat / 255) * 100, 100)}%`,
                        backgroundColor: primaryColor,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Moves <span className={styles.movesNote}>(showing first 8)</span></h3>
            <div className={styles.moves}>
              {displayedMoves.map(({ move }) => (
                <span key={move.name} className={styles.moveBadge}>
                  {move.name}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default PokemonModal
