import type { SavedLocation } from '../types/types';

type Action =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetch_started'; id: string }
  | { type: 'refetch_succeeded'; id: string; weather: NonNullable<SavedLocation['weather']> }
  | { type: 'refetch_failed'; id: string; error: string };

export function savedLocationsReducer(state: SavedLocation[], action: Action): SavedLocation[] {
  switch (action.type) {
    case 'added': {
      const isExist = state.some(
        (location) =>
          location.latitude === action.location.latitude &&
          location.longitude === action.location.longitude,
      );
      if (isExist) {
        return state;
      }
      return [...state, action.location];
    }
    case 'removed': {
      return state.filter((location) => location.id !== action.id);
    }
    case 'refetch_started': {
      return state.map((location): SavedLocation =>
        location.id === action.id ? { ...location, status: 'loading', error: '' } : location,
      );
    }
    case 'refetch_succeeded': {
      return state.map((location): SavedLocation =>
        location.id === action.id
          ? { ...location, weather: action.weather, status: 'success' }
          : location,
      );
    }
    case 'refetch_failed': {
      return state.map((location): SavedLocation =>
        location.id === action.id
          ? { ...location, error: action.error, status: 'error' }
          : location,
      );
    }
  }
}
