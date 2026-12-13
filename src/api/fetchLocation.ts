import type { LocationDataResponse } from '../types/types';

export async function fetchLocation(city: string, signal: AbortSignal) {
  const params = new URLSearchParams({ name: city, count: String(1) });
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
    signal: signal,
  });

  if (!response.ok) {
    throw new Error('Request for coordinates failed');
  }

  const { results } = (await response.json()) as LocationDataResponse;

  if (!results) {
    throw new Error('City with this name not found');
  }

  const { latitude, longitude, name } = results[0];
  if (typeof latitude === 'number' && typeof longitude === 'number' && typeof name === 'string') {
    return { latitude, longitude, name };
  }
  throw new Error('Coordinates are not valid');
}
