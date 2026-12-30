import type { CharacterResponse } from '../types';
import { CHARACTER_API_URL } from './consts';

const EMPTY_CHARACTER_RESPONSE: CharacterResponse = {
  info: {
    count: 0,
    pages: 0,
    next: null,
    prev: null,
  },
  results: [],
};

interface FetchCharactersParams {
  page: number;
  signal: AbortSignal;
  name?: string;
}

export async function fetchCharacters({
  page,
  signal,
  name,
}: FetchCharactersParams): Promise<CharacterResponse> {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (name) {
    params.set('name', name);
  }

  const response = await fetch(`${CHARACTER_API_URL}?${params}`, { signal });

  if (!response.ok) {
    if (response.status === 404) {
      return EMPTY_CHARACTER_RESPONSE;
    }
    throw new Error('Request for characters failed');
  }

  const result: CharacterResponse = await response.json();

  return result;
}
