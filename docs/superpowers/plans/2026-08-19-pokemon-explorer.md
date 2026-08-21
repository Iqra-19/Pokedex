# Pokemon Explorer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a polished, responsive Pokemon Explorer SPA that fetches from PokéAPI, looks like a junior developer wrote it, and covers all core requirements plus Favorites and Dark Mode bonus features.

**Architecture:** Single-page app with all state in `App.tsx` using `useState`/`useEffect`. Detail view is a CSS modal (no routing). Batch-fetch pokemon details via `Promise.all` after each list call. Separate service module for all API calls.

**Tech Stack:** Vite + React 18 + TypeScript, CSS Modules for component styles, plain `index.css` for globals/CSS vars, Lucide React for icons.

**Spec:** Frontend Assignment: Public API Integration & UI (PDF provided in session)

## Global Constraints

- PokéAPI base URL: `https://pokeapi.co/api/v2`
- No API key required — plain `fetch` calls only
- Default page size: 20 pokemon per load
- Supported types for filter: normal, fire, water, grass, electric, psychic, ghost, ice, dragon, dark, fairy, fighting, flying, poison, ground, rock, bug, steel
- Responsive breakpoints: mobile ≤ 600px, tablet ≤ 900px, desktop > 900px
- Images: use `pokemon.sprites.other['official-artwork'].front_default`
- Stat max for progress bar: 255 (highest possible base stat)

---

### Task 1: Project Scaffold & Dependencies

**Files:**
- Create: `package.json` (via scaffold)
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `src/main.tsx`
- Create: `index.html`

**Interfaces:**
- Produces: runnable dev server at `http://localhost:5173`

- [ ] **Step 1: Scaffold the project**

```bash
cd /media/tntra/HDD/projects/pokedex
npm create vite@latest . -- --template react-ts
# When prompted: "Current directory is not empty. Remove existing files?" → Yes
# Framework: React, Variant: TypeScript
```

- [ ] **Step 2: Install dependencies**

```bash
npm install
npm install lucide-react
```

- [ ] **Step 3: Clean up Vite boilerplate**

Delete these files — they're just noise:
```bash
rm -f src/App.css src/assets/react.svg public/vite.svg
```

Then open `src/App.tsx` and replace everything with a minimal placeholder:
```tsx
function App() {
  return <div>Pokemon Explorer</div>
}

export default App
```

And `src/index.css` — empty it completely (we'll fill it in Task 4).

- [ ] **Step 4: Verify dev server starts**

```bash
npm run dev
```
Expected: browser shows "Pokemon Explorer" text, no errors in console.

- [ ] **Step 5: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold vite react ts project"
```

---

### Task 2: TypeScript Types

**Files:**
- Create: `src/types/pokemon.ts`

**Interfaces:**
- Produces: `PokemonListResponse`, `Pokemon`, `PokemonType`, `PokemonStat`, `PokemonAbility`, `PokemonMove` — imported by all other files

- [ ] **Step 1: Create the types file**

```bash
mkdir -p src/types
```

Create `src/types/pokemon.ts`:

```typescript
export interface PokemonListItem {
  name: string
  url: string
}

export interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: PokemonListItem[]
}

export interface PokemonType {
  slot: number
  type: {
    name: string
    url: string
  }
}

export interface PokemonStat {
  base_stat: number
  effort: number
  stat: {
    name: string
    url: string
  }
}

export interface PokemonAbility {
  ability: {
    name: string
    url: string
  }
  is_hidden: boolean
  slot: number
}

export interface PokemonMove {
  move: {
    name: string
    url: string
  }
}

export interface PokemonSprites {
  front_default: string
  other: {
    'official-artwork': {
      front_default: string
    }
  }
}

export interface Pokemon {
  id: number
  name: string
  base_experience: number
  height: number
  weight: number
  sprites: PokemonSprites
  types: PokemonType[]
  stats: PokemonStat[]
  abilities: PokemonAbility[]
  moves: PokemonMove[]
}

export interface PokemonTypeResponse {
  pokemon: Array<{
    pokemon: PokemonListItem
    slot: number
  }>
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/types/pokemon.ts
git commit -m "feat: add pokemon TypeScript types"
```

---

### Task 3: API Service

**Files:**
- Create: `src/services/pokemonApi.ts`

**Interfaces:**
- Consumes: `Pokemon`, `PokemonListResponse`, `PokemonTypeResponse` from `../types/pokemon`
- Produces:
  - `fetchPokemonList(limit: number, offset: number): Promise<PokemonListResponse>`
  - `fetchPokemonDetail(nameOrId: string | number): Promise<Pokemon>`
  - `fetchPokemonByType(type: string): Promise<PokemonTypeResponse>`
  - `fetchMultiplePokemon(names: string[]): Promise<Pokemon[]>`

- [ ] **Step 1: Create the service**

```bash
mkdir -p src/services
```

Create `src/services/pokemonApi.ts`:

```typescript
import type { Pokemon, PokemonListResponse, PokemonTypeResponse } from '../types/pokemon'

const BASE_URL = 'https://pokeapi.co/api/v2'

export async function fetchPokemonList(limit = 20, offset = 0): Promise<PokemonListResponse> {
  const res = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`)
  if (!res.ok) throw new Error('Failed to load pokemon list')
  return res.json()
}

export async function fetchPokemonDetail(nameOrId: string | number): Promise<Pokemon> {
  const res = await fetch(`${BASE_URL}/pokemon/${nameOrId}`)
  if (res.status === 404) throw new Error('Pokemon not found')
  if (!res.ok) throw new Error('Failed to load pokemon')
  return res.json()
}

export async function fetchPokemonByType(type: string): Promise<PokemonTypeResponse> {
  const res = await fetch(`${BASE_URL}/type/${type}`)
  if (!res.ok) throw new Error(`Failed to load ${type} type pokemon`)
  return res.json()
}

export async function fetchMultiplePokemon(names: string[]): Promise<Pokemon[]> {
  const results = await Promise.allSettled(
    names.map((name) => fetchPokemonDetail(name))
  )
  return results
    .filter((r): r is PromiseFulfilledResult<Pokemon> => r.status === 'fulfilled')
    .map((r) => r.value)
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/services/pokemonApi.ts
git commit -m "feat: add pokemon API service"
```

---

### Task 4: Type Colors Utility & Global Styles

**Files:**
- Create: `src/utils/typeColors.ts`
- Modify: `src/index.css`

**Interfaces:**
- Produces: `typeColors: Record<string, string>` — used by PokemonCard and TypeFilter

- [ ] **Step 1: Create typeColors utility**

```bash
mkdir -p src/utils
```

Create `src/utils/typeColors.ts`:

```typescript
export const typeColors: Record<string, string> = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  grass: '#78C850',
  electric: '#F8D030',
  psychic: '#F85888',
  ghost: '#705898',
  ice: '#98D8D8',
  dragon: '#7038F8',
  dark: '#705848',
  fairy: '#EE99AC',
  fighting: '#C03028',
  flying: '#A890F0',
  poison: '#A040A0',
  ground: '#E0C068',
  rock: '#B8A038',
  bug: '#A8B820',
  steel: '#B8B8D0',
}

export function getTypeColor(typeName: string): string {
  return typeColors[typeName.toLowerCase()] ?? '#A8A878'
}

// lighter pastel version for card backgrounds
export function getTypeBg(typeName: string): string {
  const color = getTypeColor(typeName)
  return color + '22'  // 13% opacity hex
}
```

- [ ] **Step 2: Write global CSS**

Replace `src/index.css` with:

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg: #f5f5f5;
  --surface: #ffffff;
  --surface-2: #f0f0f0;
  --text: #1a1a1a;
  --text-muted: #666666;
  --border: #e0e0e0;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.15);
  --radius: 12px;
  --radius-sm: 6px;
  --transition: 0.2s ease;
}

[data-theme='dark'] {
  --bg: #1a1a2e;
  --surface: #16213e;
  --surface-2: #0f3460;
  --text: #e0e0e0;
  --text-muted: #9e9e9e;
  --border: #2a2a4a;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  --shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.5);
}

body {
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background-color: var(--bg);
  color: var(--text);
  transition: background-color var(--transition), color var(--transition);
  min-height: 100vh;
}

button {
  cursor: pointer;
  border: none;
  background: none;
  font-family: inherit;
}

input {
  font-family: inherit;
}

img {
  display: block;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/utils/typeColors.ts src/index.css
git commit -m "feat: add type colors and global styles"
```

---

### Task 5: SkeletonCard Component

**Files:**
- Create: `src/components/SkeletonCard.tsx`
- Create: `src/components/SkeletonCard.module.css`

**Interfaces:**
- Produces: `<SkeletonCard />` — rendered by App while loading

- [ ] **Step 1: Create the component**

```bash
mkdir -p src/components
```

Create `src/components/SkeletonCard.tsx`:

```tsx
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
```

Create `src/components/SkeletonCard.module.css`:

```css
.card {
  background: var(--surface);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.image {
  width: 100%;
  aspect-ratio: 1;
  background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.id {
  height: 12px;
  width: 40px;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.name {
  height: 18px;
  width: 70%;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.types {
  display: flex;
  gap: 6px;
}

.badge {
  height: 24px;
  width: 60px;
  border-radius: 20px;
  background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
```

- [ ] **Step 2: Quick visual check — add to App.tsx temporarily**

```tsx
import SkeletonCard from './components/SkeletonCard'

function App() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, padding: 16 }}>
      {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  )
}
export default App
```

Run `npm run dev` and verify the shimmer animation looks right.

- [ ] **Step 3: Revert App.tsx to placeholder**

```tsx
function App() {
  return <div>Pokemon Explorer</div>
}
export default App
```

- [ ] **Step 4: Commit**

```bash
git add src/components/SkeletonCard.tsx src/components/SkeletonCard.module.css src/App.tsx
git commit -m "feat: add skeleton card loading component"
```

---

### Task 6: ErrorState Component

**Files:**
- Create: `src/components/ErrorState.tsx`
- Create: `src/components/ErrorState.module.css`

**Interfaces:**
- Produces: `<ErrorState message: string, onRetry?: () => void, type?: 'error' | 'empty' | 'notFound' />`

- [ ] **Step 1: Create the component**

Create `src/components/ErrorState.tsx`:

```tsx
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
```

Create `src/components/ErrorState.module.css`:

```css
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 60px 20px;
  text-align: center;
  grid-column: 1 / -1;
}

.emoji {
  font-size: 48px;
  line-height: 1;
}

.message {
  color: var(--text-muted);
  font-size: 16px;
  max-width: 320px;
  line-height: 1.5;
}

.retryBtn {
  padding: 10px 24px;
  border-radius: var(--radius-sm);
  background: #e53935;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  transition: opacity var(--transition);
}

.retryBtn:hover {
  opacity: 0.85;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ErrorState.tsx src/components/ErrorState.module.css
git commit -m "feat: add error/empty state component"
```

---

### Task 7: PokemonCard Component

**Files:**
- Create: `src/components/PokemonCard.tsx`
- Create: `src/components/PokemonCard.module.css`

**Interfaces:**
- Consumes: `Pokemon` from `../types/pokemon`, `getTypeColor`, `getTypeBg` from `../utils/typeColors`
- Produces: `<PokemonCard pokemon: Pokemon, isFavorite: boolean, onFavorite: (id: number) => void, onClick: (pokemon: Pokemon) => void />`

- [ ] **Step 1: Create the component**

Create `src/components/PokemonCard.tsx`:

```tsx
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
```

Create `src/components/PokemonCard.module.css`:

```css
.card {
  position: relative;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  cursor: pointer;
  transition: transform var(--transition), box-shadow var(--transition);
  animation: fadeIn 0.3s ease both;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}

.card:focus-visible {
  outline: 2px solid #6890F0;
  outline-offset: 2px;
}

.favoriteBtn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  box-shadow: 0 1px 4px rgba(0,0,0,0.15);
  transition: color var(--transition), transform var(--transition);
  z-index: 1;
}

.favoriteBtn:hover {
  transform: scale(1.15);
}

.favoriteBtn.active {
  color: #e53935;
}

.id {
  display: block;
  padding: 12px 12px 0;
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 600;
}

.imageWrapper {
  padding: 8px 20px;
  display: flex;
  justify-content: center;
}

.image {
  width: 100%;
  max-width: 120px;
  aspect-ratio: 1;
  object-fit: contain;
  transition: transform var(--transition);
}

.card:hover .image {
  transform: scale(1.08);
}

.info {
  padding: 8px 12px 14px;
}

.name {
  font-size: 15px;
  font-weight: 700;
  text-transform: capitalize;
  margin-bottom: 8px;
  color: var(--text);
}

.types {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.typeBadge {
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  padding: 3px 10px;
  border-radius: 20px;
  text-transform: capitalize;
  letter-spacing: 0.3px;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/PokemonCard.tsx src/components/PokemonCard.module.css
git commit -m "feat: add pokemon card component"
```

---

### Task 8: SearchBar Component

**Files:**
- Create: `src/components/SearchBar.tsx`
- Create: `src/components/SearchBar.module.css`

**Interfaces:**
- Produces: `<SearchBar value: string, onChange: (v: string) => void, onSearch: (v: string) => void, onClear: () => void />`

- [ ] **Step 1: Create the component**

Create `src/components/SearchBar.tsx`:

```tsx
import { Search, X } from 'lucide-react'
import styles from './SearchBar.module.css'

interface Props {
  value: string
  onChange: (value: string) => void
  onSearch: (value: string) => void
  onClear: () => void
}

function SearchBar({ value, onChange, onSearch, onClear }: Props) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && value.trim()) {
      onSearch(value.trim().toLowerCase())
    }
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
```

Create `src/components/SearchBar.module.css`:

```css
.wrapper {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 400px;
}

.icon {
  position: absolute;
  left: 12px;
  color: var(--text-muted);
  pointer-events: none;
}

.input {
  width: 100%;
  padding: 10px 36px 10px 40px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text);
  font-size: 14px;
  transition: border-color var(--transition), box-shadow var(--transition);
  outline: none;
}

.input::placeholder {
  color: var(--text-muted);
}

.input:focus {
  border-color: #6890F0;
  box-shadow: 0 0 0 3px rgba(104, 144, 240, 0.15);
}

.clearBtn {
  position: absolute;
  right: 10px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  transition: color var(--transition);
}

.clearBtn:hover {
  color: var(--text);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/SearchBar.tsx src/components/SearchBar.module.css
git commit -m "feat: add search bar component"
```

---

### Task 9: TypeFilter Component

**Files:**
- Create: `src/components/TypeFilter.tsx`
- Create: `src/components/TypeFilter.module.css`

**Interfaces:**
- Consumes: `getTypeColor` from `../utils/typeColors`
- Produces: `<TypeFilter activeType: string, onChange: (type: string) => void />`

- [ ] **Step 1: Create the component**

Create `src/components/TypeFilter.tsx`:

```tsx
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
```

Create `src/components/TypeFilter.module.css`:

```css
.wrapper {
  width: 100%;
}

.scrollArea {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
}

.scrollArea::-webkit-scrollbar {
  height: 4px;
}
.scrollArea::-webkit-scrollbar-track {
  background: transparent;
}
.scrollArea::-webkit-scrollbar-thumb {
  background: var(--border);
  border-radius: 4px;
}

.btn {
  padding: 6px 14px;
  border-radius: 20px;
  border: 1.5px solid;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
  white-space: nowrap;
  background: transparent;
  transition: background-color var(--transition), color var(--transition), transform var(--transition);
  flex-shrink: 0;
}

.btn:hover {
  transform: translateY(-1px);
}

.btn.active {
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/TypeFilter.tsx src/components/TypeFilter.module.css
git commit -m "feat: add type filter component"
```

---

### Task 10: PokemonModal Component

**Files:**
- Create: `src/components/PokemonModal.tsx`
- Create: `src/components/PokemonModal.module.css`

**Interfaces:**
- Consumes: `Pokemon` from `../types/pokemon`, `getTypeColor` from `../utils/typeColors`
- Produces: `<PokemonModal pokemon: Pokemon | null, onClose: () => void />`

- [ ] **Step 1: Create the component**

Create `src/components/PokemonModal.tsx`:

```tsx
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
```

Create `src/components/PokemonModal.module.css`:

```css
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
  backdrop-filter: blur(4px);
  animation: fadeIn 0.2s ease;
}

.modal {
  background: var(--surface);
  border-radius: var(--radius);
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: fadeIn 0.25s ease;
}

.header {
  padding: 24px 20px 20px;
  text-align: center;
  position: relative;
  border-radius: var(--radius) var(--radius) 0 0;
}

.headerActions {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 8px;
}

.closeBtn, .favoriteBtn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  box-shadow: var(--shadow);
  transition: transform var(--transition), color var(--transition);
}

.closeBtn:hover, .favoriteBtn:hover {
  transform: scale(1.1);
  color: var(--text);
}

.favoriteBtn.favoriteActive {
  color: #e53935;
}

.id {
  font-size: 13px;
  color: var(--text-muted);
  font-weight: 600;
}

.image {
  width: 160px;
  height: 160px;
  object-fit: contain;
  margin: 8px auto;
}

.name {
  font-size: 26px;
  font-weight: 800;
  text-transform: capitalize;
  color: var(--text);
  margin-bottom: 10px;
}

.types {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.typeBadge {
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  padding: 4px 14px;
  border-radius: 20px;
  text-transform: capitalize;
}

.body {
  padding: 0 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.basicInfo {
  display: flex;
  gap: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.infoItem {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  gap: 4px;
  border-right: 1px solid var(--border);
}

.infoItem:last-child {
  border-right: none;
}

.infoLabel {
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.infoValue {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
}

.section {}

.sectionTitle {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.movesNote {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
}

.abilities {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.abilityBadge {
  padding: 5px 12px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font-size: 13px;
  text-transform: capitalize;
  color: var(--text);
}

.abilityBadge.hidden {
  border: 1px dashed var(--border);
  color: var(--text-muted);
}

.stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.statRow {
  display: grid;
  grid-template-columns: 70px 36px 1fr;
  align-items: center;
  gap: 8px;
}

.statName {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 600;
}

.statValue {
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  text-align: right;
}

.statBarBg {
  height: 8px;
  background: var(--surface-2);
  border-radius: 4px;
  overflow: hidden;
}

.statBar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.6s ease;
}

.moves {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.moveBadge {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  font-size: 12px;
  text-transform: capitalize;
  color: var(--text);
  border: 1px solid var(--border);
}

@media (max-width: 600px) {
  .image {
    width: 120px;
    height: 120px;
  }

  .name {
    font-size: 22px;
  }
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/components/PokemonModal.tsx src/components/PokemonModal.module.css
git commit -m "feat: add pokemon detail modal"
```

---

### Task 11: App Header & Layout Styles

**Files:**
- Modify: `src/App.tsx` (header + layout shell)
- Create: `src/App.module.css`

**Interfaces:**
- Produces: full App.tsx with header (title + dark mode toggle), layout skeleton, no data yet

- [ ] **Step 1: Write App.module.css**

Create `src/App.module.css`:

```css
.app {
  min-height: 100vh;
}

.header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 50;
  box-shadow: var(--shadow);
}

.headerInner {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
}

.logo {
  font-size: 22px;
  font-weight: 800;
  color: var(--text);
  white-space: nowrap;
  flex-shrink: 0;
}

.logo span {
  color: #e53935;
}

.headerRight {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 12px;
}

.themeBtn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  font-size: 18px;
  transition: background var(--transition), transform var(--transition);
  flex-shrink: 0;
}

.themeBtn:hover {
  background: var(--border);
  transform: rotate(15deg);
}

.favCount {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px;
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.topControls {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
}

.loadMoreWrapper {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.loadMoreBtn {
  padding: 12px 36px;
  border-radius: var(--radius-sm);
  background: #e53935;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  transition: opacity var(--transition), transform var(--transition);
  box-shadow: 0 4px 12px rgba(229, 57, 53, 0.35);
}

.loadMoreBtn:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.loadMoreBtn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.resultsInfo {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 12px;
  }
}

@media (max-width: 600px) {
  .header {
    padding: 0 16px;
  }

  .main {
    padding: 16px;
  }

  .grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .logo {
    font-size: 18px;
  }
}
```

- [ ] **Step 2: Write App.tsx shell**

Replace `src/App.tsx` with:

```tsx
import { useState, useEffect, useCallback } from 'react'
import type { Pokemon } from './types/pokemon'
import {
  fetchPokemonList,
  fetchMultiplePokemon,
  fetchPokemonDetail,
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
  }, [loadInitialPokemon])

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
      // silently fail on load more, not critical
    } finally {
      setLoadingMore(false)
    }
  }

  async function handleSearch(query: string) {
    if (!query) return
    try {
      setSearching(true)
      setSearchError(null)
      setActiveType('all')
      const pokemon = await fetchPokemonDetail(query)
      setSearchResult([pokemon])
    } catch (err) {
      setSearchResult([])
      setSearchError(err instanceof Error ? err.message : 'Pokemon not found')
    } finally {
      setSearching(false)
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
            onSearch={handleSearch}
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
```

- [ ] **Step 3: Verify TypeScript compiles and dev server runs**

```bash
npx tsc --noEmit
npm run dev
```
Expected: app loads, fetches 20 pokemon, cards render with images and type badges, skeleton shows while loading.

- [ ] **Step 4: Smoke-test core flows in browser**
  - Search "pikachu" → press Enter → Pikachu card appears
  - Search "zzzzz" → "not found" error state appears
  - Clear search → grid restores
  - Click a card → modal opens with stats
  - Press Escape → modal closes
  - Click Fire type → fire pokemon appear
  - Click All → original list restores
  - Click heart → favorites counter updates in header
  - Toggle dark mode → theme switches

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/App.module.css
git commit -m "feat: wire up full app with all core features"
```

---

### Task 12: README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write README.md**

Create `README.md` at the project root:

```markdown
# Pokemon Explorer

A responsive Pokemon Explorer app built with React and TypeScript.

## Features

- Browse 800+ Pokemon with a beautiful card grid
- Search by name with error handling for invalid names
- Filter by Pokemon type (Fire, Water, Grass, Electric, and more)
- Load More button to paginate results
- Detailed view with stats, abilities, and moves
- Favorites with localStorage persistence
- Dark mode
- Skeleton loading states
- Responsive design (mobile, tablet, desktop)

## Tech Stack

- React 18 + TypeScript
- Vite (build tool)
- CSS Modules (styling)
- Lucide React (icons)

## API Used

[PokéAPI](https://pokeapi.co/api/v2/) — free, no authentication required.

Endpoints used:
- `GET /pokemon?limit=20&offset=0` — paginated list
- `GET /pokemon/{name}` — individual pokemon details
- `GET /type/{type}` — pokemon by type

## Installation

```bash
git clone <repo-url>
cd pokedex
npm install
```

## Running Locally

```bash
npm run dev
```

Open http://localhost:5173

## Project Structure

```
src/
├── components/       # Reusable UI components
├── services/         # API calls
├── types/            # TypeScript interfaces
├── utils/            # Type color mapping
├── App.tsx           # Main app with state management
└── index.css         # Global styles and CSS variables
```

## Challenges Faced

- The PokéAPI list endpoint only returns names, not full data. Had to batch-fetch details for each Pokemon using Promise.allSettled to handle partial failures gracefully.
- Type-based filtering required fetching the full type response (which can include hundreds of Pokemon) and slicing to the first 20 for performance.

## Future Improvements

- Add React Router for shareable Pokemon URLs
- Sort by stat (Attack, Speed, HP)
- Pokemon comparison side by side
- Cache API responses in memory to avoid re-fetching
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README"
```

---

## Self-Review Against Spec

**Spec coverage check:**
- [x] Pokemon listing with cards (id, image, name, types, type-based styling) — Task 7, 11
- [x] Search by name, not-found handling — Task 8, 11
- [x] Load More pagination — Task 11
- [x] Pokemon detail view (image, name, id, types, height, weight, abilities, stats, moves) — Task 10
- [x] Type filtering — Task 9, 11
- [x] Responsive design (desktop/tablet/mobile) — App.module.css media queries
- [x] Skeleton loading states — Task 5
- [x] Error handling with retry — Task 6, 11
- [x] Empty state — Task 6, 11
- [x] Favorites (localStorage) — Task 11
- [x] Dark mode — Task 4, 11
- [x] Keyboard accessibility (Enter to search, Escape to close modal) — Task 8, 10
- [x] README — Task 12

**Placeholder scan:** None found — all steps include actual code.

**Type consistency:**
- `Pokemon`, `PokemonListResponse`, `PokemonTypeResponse` defined in Task 2, used in Tasks 3, 7, 8, 9, 10, 11
- `fetchMultiplePokemon(names: string[])` defined in Task 3, used in Task 11 ✓
- `getTypeColor(typeName: string)` defined in Task 4, used in Tasks 7, 9, 10 ✓
- `<PokemonCard pokemon isFavorite onFavorite onClick />` defined in Task 7, used in Task 11 ✓
- `<PokemonModal pokemon onClose isFavorite onFavorite />` defined in Task 10, used in Task 11 ✓
