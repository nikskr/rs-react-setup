export interface CharacterResponseInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

export interface CharacterResult {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: string;
  origin: CharacterPlacement;
  location: CharacterPlacement;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharacterPlacement {
  name: string;
  url: string;
}

export interface CharacterResponse {
  info: CharacterResponseInfo;
  results: CharacterResult[];
}
