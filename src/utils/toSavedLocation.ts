import type { SavedLocation, SearchResult } from '../types/types';
import { fahrenheitToCelsius } from './degreesConversion';

export function toSavedLocation(
  result: SearchResult,
  id: string = crypto.randomUUID(),
): SavedLocation {
  if (!result) {
    throw new Error('Cannot save weather data');
  }
  const tempC =
    result.units === 'imperial' ? fahrenheitToCelsius(result.temperature) : result.temperature;

  return {
    id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    status: 'success',
    units: result.units,
    weather: {
      tempC,
      code: result.code,
      fetchedAt: result.fetchedAt,
    },
  };
}
