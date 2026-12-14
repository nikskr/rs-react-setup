import type { SavedLocation, Status, Units } from '../types/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isUnits(value: unknown): value is Units {
  return value === 'metric' || value === 'imperial';
}

export function isStatus(value: unknown): value is Status {
  return value === 'idle' || value === 'loading' || value === 'success' || value === 'error';
}

export function isWeatherData(value: unknown): value is SavedLocation['weather'] {
  if (!isRecord(value)) return false;

  return (
    typeof value.tempC === 'number' &&
    Number.isFinite(value.tempC) &&
    typeof value.code === 'number' &&
    Number.isFinite(value.code) &&
    typeof value.fetchedAt === 'number' &&
    Number.isFinite(value.fetchedAt)
  );
}

export function isSavedLocationArray(value: unknown): value is SavedLocation[] {
  if (!Array.isArray(value)) return false;

  return value.every((item) => {
    if (!isRecord(item)) return false;

    const hasValidWeather = item.weather === undefined ? true : isWeatherData(item.weather);

    return (
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.latitude === 'number' &&
      Number.isFinite(item.latitude) &&
      typeof item.longitude === 'number' &&
      Number.isFinite(item.longitude) &&
      isUnits(item.units) &&
      isStatus(item.status) &&
      hasValidWeather
    );
  });
}
