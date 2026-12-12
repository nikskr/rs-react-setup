import { useEffect, useState } from 'react';
import { SearchBar } from './components/SearchBar/SearchBar';
import {
  type LocationDataResponse,
  type WeatherDataResponse,
  type Status,
  type Units,
} from './types/types';
import ResultArea from './components/ResultArea/ResultArea';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [status, setStatus] = useState<Status>('idle');
  const [data, setData] = useState<WeatherDataResponse>();
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    if (!city) {
      return;
    }

    const controller = new AbortController();

    async function loadCoordinates() {
      setStatus('loading');
      setFetchError('');
      const params = new URLSearchParams({ name: city, count: String(1) });
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('Request for coordinates failed');
      }

      const { results } = (await response.json()) as LocationDataResponse;

      if (!results) {
        throw new Error('City with this name not found');
      }

      const { latitude, longitude } = results[0];
      if (latitude && longitude) {
        return { latitude, longitude };
      }
      throw new Error('Coordinates are not valid');
    }

    async function loadForecastData() {
      try {
        const { latitude, longitude } = await loadCoordinates();

        const params = new URLSearchParams({
          longitude: String(longitude),
          latitude: String(latitude),
          current: 'temperature_2m,weather_code',
        });

        if (units !== 'metric') {
          params.set('temperature_unit', 'fahrenheit');
          params.set('wind_speed_unit', 'mph');
          params.set('precipitation_unit', 'inch');
        }

        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Request for forecast failed');
        }

        const result: WeatherDataResponse = await response.json();

        setData(result);
        setStatus('success');
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setStatus('error');
        if (error instanceof TypeError) {
          setFetchError('Unable to load forecast data. Check your connection.');
        } else if (error instanceof Error) {
          setFetchError(error.message);
        } else {
          setFetchError('Undefined error. Try again later.');
        }
      }
    }

    loadForecastData();

    return () => controller.abort();
  }, [city, units]);

  return (
    <main>
      <SearchBar
        onSearch={(city, units) => {
          setCity(city);
          setUnits(units);
        }}
      />
      <ResultArea status={status} data={data} fetchError={fetchError} />
    </main>
  );
}
