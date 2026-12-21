import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import { routeTree } from './router';
import { fetchCharacters } from './api/fetchCharacters';
import { fetchCharacter } from './api/fetchCharacter';
import { renderWithRouter } from './test/renderWithRouter';
import type { CharacterResponse, CharacterResult } from './types';

vi.mock('./api/fetchCharacters');
vi.mock('./api/fetchCharacter');

const mockCharactersResponse: CharacterResponse = {
  info: {
    count: 2,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (C-137)', url: '' },
      location: { name: 'Citadel of Ricks', url: '' },
      image: 'https://rickandmortyapi.com',
      episode: [],
      url: '',
      created: '',
    },
    {
      id: 5,
      name: 'Jerry Smith',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: { name: 'Earth (Replacement Dimension)', url: '' },
      location: { name: 'Earth (Replacement Dimension)', url: '' },
      image: 'https://rickandmortyapi.com',
      episode: [],
      url: '',
      created: '',
    },
  ],
};

const mockJerryDetail: CharacterResult = {
  ...mockCharactersResponse.results[1],
};

describe('App routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchCharacters).mockResolvedValue(mockCharactersResponse);
    vi.mocked(fetchCharacter).mockResolvedValue(mockJerryDetail);
  });

  describe('character catalog and detail routes', () => {
    it('renders mocked character names on /?page=1', async () => {
      await renderWithRouter(null, {
        routeTree,
        initialEntries: ['/?page=1'],
      });

      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
      expect(screen.getByText('Jerry Smith')).toBeInTheDocument();
    });

    it('renders both the character list and detail heading on /5?page=1', async () => {
      await renderWithRouter(null, {
        routeTree,
        initialEntries: ['/5?page=1'],
      });

      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /jerry smith/iu })).toBeInTheDocument();
    });

    it('renders the list and "Character not found." when fetchCharacter returns null on /99999', async () => {
      vi.mocked(fetchCharacter).mockResolvedValueOnce(null);

      await renderWithRouter(null, {
        routeTree,
        initialEntries: ['/99999'],
      });

      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
      expect(screen.getByText(/character not found\./iu)).toBeInTheDocument();
    });
  });

  describe('static and fallback routes', () => {
    it('renders the global 404 heading on /abc', async () => {
      await renderWithRouter(null, {
        routeTree,
        initialEntries: ['/abc'],
      });

      expect(screen.getByRole('heading', { name: /404|not found/iu })).toBeInTheDocument();
      expect(fetchCharacters).not.toHaveBeenCalled();
      expect(fetchCharacter).not.toHaveBeenCalled();
    });

    it('renders the course link on /about', async () => {
      await renderWithRouter(null, {
        routeTree,
        initialEntries: ['/about'],
      });

      expect(screen.getByRole('link', { name: /rs school|react/iu })).toBeInTheDocument();
    });
  });
});
