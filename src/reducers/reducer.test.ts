import { savedLocationsReducer } from './reducer';
import type { SavedLocation } from '../types/types';

type Weather = NonNullable<SavedLocation['weather']>;

const sampleWeather: Weather = {
  tempC: 20,
  code: 0,
  fetchedAt: 1700000000,
};

function makeLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '1',
    name: 'Paris',
    latitude: 48.85,
    longitude: 2.35,
    units: 'metric',
    status: 'success',
    error: '',
    weather: sampleWeather,
    ...overrides,
  };
}

describe('savedLocationsReducer', () => {
  it('adds a new location and ignores duplicates by coordinates', () => {
    const paris = makeLocation();
    const addedState = savedLocationsReducer([], { type: 'added', location: paris });

    expect(addedState).toEqual([paris]);

    const duplicate = makeLocation({ id: '2', name: 'Paris 2' });
    const afterDuplicate = savedLocationsReducer(addedState, {
      type: 'added',
      location: duplicate,
    });

    expect(afterDuplicate).toBe(addedState);
  });

  it('removes an item by id and keeps the order', () => {
    const a = makeLocation({ id: 'a' });
    const b = makeLocation({ id: 'b' });
    const c = makeLocation({ id: 'c' });

    const next = savedLocationsReducer([a, b, c], { type: 'removed', id: 'b' });

    expect(next).toEqual([a, c]);
  });

  it('handles refetch lifecycle without mutating previous state', () => {
    const initial = [
      makeLocation({ id: '1', status: 'error', error: 'Boom' }),
      makeLocation({ id: '2', name: 'Berlin' }),
    ];

    const started = savedLocationsReducer(initial, { type: 'refetch_started', id: '1' });
    expect(started[0]).toMatchObject({ status: 'loading', error: '' });
    expect(started[1]).toBe(initial[1]);
    expect(initial[0].status).toBe('error');

    const newWeather = { ...sampleWeather, tempC: 25 } as Weather;
    const succeeded = savedLocationsReducer(started, {
      type: 'refetch_succeeded',
      id: '1',
      weather: newWeather,
    });
    expect(succeeded[0]).toMatchObject({ status: 'success', weather: newWeather });

    const failed = savedLocationsReducer(started, {
      type: 'refetch_failed',
      id: '1',
      error: 'HTTP 500',
    });
    expect(failed[0]).toMatchObject({ status: 'error', error: 'HTTP 500' });
  });
});
