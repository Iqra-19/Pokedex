import { useState, useEffect, useCallback } from 'react'
import type { Pokemon } from './types/pokemon'
import {
  fetchPokemonList,
  fetchMultiplePokemon,
  fetchAllPokemonNames,
  fetchPokemonByType,
} from './services/pokemonApi'
import PokemonCard from './components/PokemonCard'
import PokemonModal from './components/PokemonModal'
import SearchBar from './components/SearchBar'
import TypeFilter from './components/TypeFilter'
import SkeletonCard from './components/SkeletonCard'
import ErrorState from './components/ErrorState'
import styles from './App.module.css'

const PAGE_SIZE = 20

function App() {
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [offset, setOffset] = useState(0)

  const [allPokemonNames, setAllPokemonNames] = useState<string[]>([])
  const [searchInput, setSearchInput] = useState('')
  const [searchResult, setSearchResult] = useState<Pokemon[] | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)

  const [activeType, setActiveType] = useState('all')
  const [typeLoading, setTypeLoading] = useState(false)

  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null)
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('pokedex-favorites')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('pokedex-theme') === 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('pokedex-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('pokedex-favorites', JSON.stringify(favorites))
  }, [favorites])

  const loadInitialPokemon = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchPokemonList(PAGE_SIZE, 0)
      const details = await fetchMultiplePokemon(data.results.map((p) => p.name))
      setPokemonList(details)
      setHasMore(data.next !== null)
      setOffset(PAGE_SIZE)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadInitialPokemon()
    fetchAllPokemonNames().then(setAllPokemonNames).catch(() => {})
  }, [loadInitialPokemon])

  // debounced search — fires 400ms after user stops typing
  useEffect(() => {
    const query = searchInput.trim().toLowerCase()

    if (!query) {
      setSearchResult(null)
      setSearchError(null)
      return
    }

    setActiveType('all')

    const timer = setTimeout(async () => {
      const matches = allPokemonNames
        .filter((name) => name.includes(query))
        .slice(0, 20)

      if (matches.length === 0) {
        setSearchResult([])
        setSearchError('No Pokémon found')
        return
      }

      try {
        setSearching(true)
        setSearchError(null)
        const details = await fetchMultiplePokemon(matches)
        setSearchResult(details)
      } catch {
        setSearchResult([])
        setSearchError('Something went wrong')
      } finally {
        setSearching(false)
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput, allPokemonNames])

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return
    try {
      setLoadingMore(true)
      const data = await fetchPokemonList(PAGE_SIZE, offset)
      const details = await fetchMultiplePokemon(data.results.map((p) => p.name))
      setPokemonList((prev) => [...prev, ...details])
      setHasMore(data.next !== null)
      setOffset((prev) => prev + PAGE_SIZE)
    } catch {
      // silently fail on load more — not critical
    } finally {
      setLoadingMore(false)
    }
  }

  function handleClearSearch() {
    setSearchInput('')
    setSearchResult(null)
    setSearchError(null)
  }

  async function handleTypeChange(type: string) {
    setActiveType(type)
    setSearchResult(null)
    setSearchInput('')
    setSearchError(null)

    if (type === 'all') {
      loadInitialPokemon()
      return
    }

    try {
      setTypeLoading(true)
      setError(null)
      const data = await fetchPokemonByType(type)
      const names = data.pokemon.slice(0, PAGE_SIZE).map((p) => p.pokemon.name)
      const details = await fetchMultiplePokemon(names)
      setPokemonList(details)
      setHasMore(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to filter by type')
    } finally {
      setTypeLoading(false)
    }
  }

  function toggleFavorite(id: number) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]
    )
  }

  const displayedList = searchResult !== null ? searchResult : pokemonList
  const isLoading = loading || typeLoading || searching
  const showLoadMore = searchResult === null && activeType === 'all' && hasMore && !loading

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.logo}>
            <span>Poke</span>dex
          </h1>
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onClear={handleClearSearch}
          />
          <div className={styles.headerRight}>
            {favorites.length > 0 && (
              <span className={styles.favCount}>♥ {favorites.length}</span>
            )}
            <button
              className={styles.themeBtn}
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle dark mode"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.controls}>
          <TypeFilter activeType={activeType} onChange={handleTypeChange} />
          {displayedList.length > 0 && !isLoading && (
            <p className={styles.resultsInfo}>
              Showing {displayedList.length} Pokémon
              {activeType !== 'all' && ` of type ${activeType}`}
              {searchResult !== null && searchInput && ` for "${searchInput}"`}
            </p>
          )}
        </div>

        <div className={styles.grid}>
          {isLoading && Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={i} />)}

          {!isLoading && error && (
            <ErrorState
              message={error}
              onRetry={activeType === 'all' ? loadInitialPokemon : undefined}
              type="error"
            />
          )}

          {!isLoading && searchError && (
            <ErrorState
              message="Pokémon not found. Try searching for another name."
              type="notFound"
            />
          )}

          {!isLoading && !error && !searchError && displayedList.length === 0 && (
            <ErrorState
              message="No Pokémon found. Try a different search or filter."
              type="empty"
            />
          )}

          {!isLoading && !error && displayedList.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              isFavorite={favorites.includes(pokemon.id)}
              onFavorite={toggleFavorite}
              onClick={setSelectedPokemon}
            />
          ))}

          {loadingMore && Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={`more-${i}`} />)}
        </div>

        {showLoadMore && (
          <div className={styles.loadMoreWrapper}>
            <button
              className={styles.loadMoreBtn}
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading...' : 'Load More'}
            </button>
          </div>
        )}
      </main>

      <PokemonModal
        pokemon={selectedPokemon}
        onClose={() => setSelectedPokemon(null)}
        isFavorite={selectedPokemon ? favorites.includes(selectedPokemon.id) : false}
        onFavorite={toggleFavorite}
      />
    </div>
  )
}

export default App
