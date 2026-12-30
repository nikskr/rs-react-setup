import type { CharacterResult } from '../types';
import { CHARACTER_API_URL } from './consts';

interface FetchCharacterParams {
  id: number;
  signal: AbortSignal;
}

export async function fetchCharacter({
  id,
  signal,
}: FetchCharacterParams): Promise<CharacterResult | null> {
  const response = await fetch(`${CHARACTER_API_URL}/${id}`, { signal });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Character request failed');
  }

  const result: CharacterResult = await response.json();

  return result;
}
