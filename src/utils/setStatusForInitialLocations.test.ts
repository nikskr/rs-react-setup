import { setStatusForInitialLocations } from './setStatusForInitialLocations';
import type { SavedLocation } from '../types/types';

function makeLocation(status: SavedLocation['status']): SavedLocation {
  return {
    id: '1',
    name: 'Paris',
    latitude: 48.85,
    longitude: 2.35,
    units: 'metric',
    status,
    error: '',
  };
}

describe('setStatusForInitialLocations', () => {
  it('resets loading items to idle and leaves other statuses unchanged', () => {
    const loadingLoc = makeLocation('loading');
    const successLoc = makeLocation('success');
    const errorLoc = makeLocation('error');

    const result = setStatusForInitialLocations([loadingLoc, successLoc, errorLoc]);

    expect(result[0].status).toBe('idle');
    expect(result[1]).toBe(successLoc);
    expect(result[2]).toBe(errorLoc);
  });
});
