import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchCharacters } from './fetchCharacters';
import { CHARACTER_API_URL } from './consts';
import type { CharacterResponse } from '../types';

const mockSuccessResponse: CharacterResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
    } as CharacterResponse['results'][number],
  ],
};

describe('fetchCharacters', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  describe('successful responses', () => {
    it('returns character data on 200 and calls the URL without name when omitted', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockSuccessResponse),
      });

      const result = await fetchCharacters({ page: 1, signal: controller.signal });

      expect(fetchMock).toHaveBeenCalledWith(`${CHARACTER_API_URL}?page=1`, {
        signal: controller.signal,
      });
      expect(result).toEqual(mockSuccessResponse);
    });

    it('includes the name query parameter when provided', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockSuccessResponse),
      });

      await fetchCharacters({ page: 2, name: 'rick', signal: controller.signal });

      expect(fetchMock).toHaveBeenCalledWith(`${CHARACTER_API_URL}?page=2&name=rick`, {
        signal: controller.signal,
      });
    });
  });

  describe('error responses', () => {
    it('returns an empty character response on 404', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: false,
        status: 404,
      });

      const result = await fetchCharacters({ page: 1, name: 'unknown', signal: controller.signal });

      expect(result).toEqual({
        info: {
          count: 0,
          pages: 0,
          next: null,
          prev: null,
        },
        results: [],
      });
    });

    it('throws an error on 500', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: false,
        status: 500,
      });

      await expect(fetchCharacters({ page: 1, signal: controller.signal })).rejects.toThrow(
        'Request for characters failed',
      );
    });
  });
});
