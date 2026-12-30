import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchCharacter } from './fetchCharacter';
import { CHARACTER_API_URL } from './consts';
import type { CharacterResult } from '../types';

const mockCharacter: CharacterResult = {
  id: 5,
  name: 'Jerry Smith',
} as CharacterResult;

describe('fetchCharacter', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  describe('successful responses', () => {
    it('returns character data on 200 and calls the URL with the character id', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockCharacter),
      });

      const result = await fetchCharacter({ id: 5, signal: controller.signal });

      expect(fetchMock).toHaveBeenCalledWith(`${CHARACTER_API_URL}/5`, {
        signal: controller.signal,
      });
      expect(result).toEqual(mockCharacter);
    });
  });

  describe('error responses', () => {
    it('returns null on 404', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: false,
        status: 404,
      });

      const result = await fetchCharacter({ id: 999, signal: controller.signal });

      expect(result).toBeNull();
    });

    it('throws an error on 500', async () => {
      const controller = new AbortController();
      fetchMock.mockResolvedValue({
        ok: false,
        status: 500,
      });

      await expect(fetchCharacter({ id: 5, signal: controller.signal })).rejects.toThrow(
        'Character request failed',
      );
    });
  });
});
