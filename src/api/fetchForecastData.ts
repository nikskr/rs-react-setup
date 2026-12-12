import type { Units, WeatherDataResponse } from '../types/types';

export async function fetchForecastData(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    longitude: String(longitude),
    latitude: String(latitude),
    current: 'temperature_2m,weather_code',
  });

  if (units !== 'metric') {
    params.set('temperature_unit', 'fahrenheit');
  }

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    signal: signal,
  });

  if (!response.ok) {
    throw new Error('Request for forecast failed');
  }

  const result: WeatherDataResponse = await response.json();
  return result;
}
