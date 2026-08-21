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

export function getTypeBg(typeName: string): string {
  const color = getTypeColor(typeName)
  return color + '22'
}
