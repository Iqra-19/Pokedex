# Pokemon Explorer

A responsive Pokemon Explorer app built with React and TypeScript. Browse, search, and filter Pokemon using the free PokéAPI.

## Features

- Browse Pokemon in a card grid with high-quality artwork
- Search by name (press Enter to search, Escape to clear)
- Filter by type (Fire, Water, Grass, Electric, and 15 more)
- Load More button for pagination
- Click any card to see detailed stats, abilities, and moves
- Mark favorites — saved across sessions with localStorage
- Dark mode toggle
- Skeleton loading animations
- Error states with retry
- Fully responsive (mobile, tablet, desktop)

## Tech Stack

- React 18 + TypeScript
- Vite
- CSS Modules
- Lucide React (icons)

## API

[PokéAPI](https://pokeapi.co/) — free, no API key needed.

Endpoints used:
- `GET /pokemon?limit=20&offset=0` — paginated list
- `GET /pokemon/{name}` — search by name
- `GET /type/{type}` — filter by type

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Project Structure

```
src/
├── components/      # UI components (PokemonCard, PokemonModal, SearchBar, etc.)
├── services/        # API calls (pokemonApi.ts)
├── types/           # TypeScript interfaces
├── utils/           # Type color mapping
├── App.tsx          # Main app — state management and layout
└── index.css        # Global styles and CSS variables
```

## A Few Notes

The PokéAPI list endpoint only gives names and URLs, not full Pokemon data. So after fetching the list, I batch-fetch all 20 details in parallel using `Promise.allSettled`. This keeps the UI fast and handles any individual failures gracefully.

Type filtering works similarly — fetch the type, grab the first 20 results, then batch-fetch their details.

Dark mode and favorites both persist to localStorage so they survive page reloads.

## What I'd Add Next

- Sort by stat (HP, Attack, Speed)
- Pokemon comparison view
- URL-based navigation so you can share a Pokemon link
- Better caching so repeated type filters don't re-fetch
