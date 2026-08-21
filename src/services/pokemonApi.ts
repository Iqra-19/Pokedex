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

export async function fetchAllPokemonNames(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/pokemon?limit=2000&offset=0`)
  if (!res.ok) throw new Error('Failed to load pokemon names')
  const data: PokemonListResponse = await res.json()
  return data.results.map((p) => p.name)
}

export async function fetchMultiplePokemon(names: string[]): Promise<Pokemon[]> {
  const results = await Promise.allSettled(
    names.map((name) => fetchPokemonDetail(name))
  )
  return results
    .filter((r): r is PromiseFulfilledResult<Pokemon> => r.status === 'fulfilled')
    .map((r) => r.value)
}
