import { toSavedLocation } from './toSavedLocation';
import type { SearchResult } from '../types/types';

function makeSearchResult(overrides: Partial<SearchResult> = {}): SearchResult {
  return {
    name: 'Paris',
    latitude: 48.85,
    longitude: 2.35,
    temperature: 20,
    units: 'metric',
    code: 0,
    fetchedAt: 1700000000,
    ...overrides,
  };
}

describe('toSavedLocation', () => {
  it('maps metric search result directly with provided id', () => {
    const saved = toSavedLocation(makeSearchResult(), 'custom-id');

    expect(saved).toEqual({
      id: 'custom-id',
      name: 'Paris',
      latitude: 48.85,
      longitude: 2.35,
      status: 'success',
      units: 'metric',
      weather: {
        tempC: 20,
        code: 0,
        fetchedAt: 1700000000,
      },
    });
  });

  it('converts imperial temperature to Celsius and generates default id', () => {
    const saved = toSavedLocation(makeSearchResult({ units: 'imperial', temperature: 68 }));

    expect(saved.id).toEqual(expect.any(String));
    expect(saved.weather?.tempC).toBe(20);
  });

  it('throws when result is missing', () => {
    expect(() => toSavedLocation(undefined as unknown as SearchResult)).toThrow(
      'Cannot save weather data',
    );
  });
});
