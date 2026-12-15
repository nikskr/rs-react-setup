import type { SavedLocation } from '../types/types';

export function setStatusForInitialLocations(locations: SavedLocation[]): SavedLocation[] {
  return locations.map((loc) => (loc.status === 'loading' ? { ...loc, status: 'idle' } : loc));
}
