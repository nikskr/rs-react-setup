import { useEffect, useState } from 'react';
import type { SearchResult, Status, Units } from '../types/types';
import { fetchForecastData } from '../api/fetchForecastData';
import { fetchLocation } from '../api/fetchLocation';

export function useForecastData(city: string, units: Units) {
  const [status, setStatus] = useState<Status>('idle');
  const [data, setData] = useState<SearchResult | undefined>();
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    if (!city) {
      return;
    }

    const controller = new AbortController();

    async function formForecastData() {
      setStatus('loading');
      setFetchError('');
      try {
        const { latitude, longitude, name } = await fetchLocation(city, controller.signal);
        const result = await fetchForecastData(latitude, longitude, units, controller.signal);
        setData({
          name,
          latitude,
          longitude,
          units,
          temperature: result.current.temperature_2m,
          code: result.current.weather_code,
          fetchedAt: Date.now(),
        });
        setStatus('success');
      } catch (error) {
        if (controller.signal.aborted) return;
        setStatus('error');
        if (error instanceof TypeError) {
          setFetchError('Connection lost. Please check your internet and try again.');
        } else if (error instanceof Error) {
          setFetchError(error.message);
        } else {
          setFetchError('Undefined error. Try again later');
        }
      }
    }

    formForecastData();

    return () => controller.abort();
  }, [city, units]);

  return { status, data, fetchError };
}
