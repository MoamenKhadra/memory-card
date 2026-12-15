const TYPE_COLORS: Record<string, string> = {
  normal: '#A8A77A',
  fire: '#EE8130',
  water: '#6390F0',
  electric: '#F7D02C',
  grass: '#7AC74C',
  ice: '#96D9D6',
  fighting: '#C22E28',
  poison: '#A33EA1',
  ground: '#E2BF65',
  flying: '#A98FF3',
  psychic: '#F95587',
  bug: '#A6B91A',
  rock: '#B6A136',
  ghost: '#735797',
  dragon: '#6F35FC',
  dark: '#705746',
  steel: '#B7B7CE',
  fairy: '#D685AD',
};

const FALLBACK_COLOR = '#8FA3C8';

export function typeColor(type: string | null | undefined): string {
  return (type && TYPE_COLORS[type]) || FALLBACK_COLOR;
}

/** Soft radial halo used behind the sprite, tinted by the Pokémon's primary type. */
export function typeGlow(type: string | null | undefined): string {
  const color = typeColor(type);
  return `radial-gradient(circle at 50% 45%, ${color}66 0%, ${color}26 46%, transparent 72%)`;
}
