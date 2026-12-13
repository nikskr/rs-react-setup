import { useEffect } from 'react';
import type { SavedLocation } from '../../types/types';
import { celsiusToFahrenheit, fahrenheitToCelsius } from '../../utils/degreesConversion';
import { fetchForecastData } from '../../api/fetchForecastData';

type Props = {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: NonNullable<SavedLocation['weather']>) => void;
  onRefetchError: (id: string, error: string) => void;
};

const SavedLocationItem = (props: Props) => {
  const { location, onRefetchError, onRefetchSuccess } = props;

  useEffect(() => {
    if (location.status !== 'loading') return;

    const controller = new AbortController();

    async function getWeather() {
      try {
        const result = await fetchForecastData(
          location.latitude,
          location.longitude,
          location.units,
          controller.signal,
        );
        const temp =
          location.units === 'metric'
            ? result.current.temperature_2m
            : fahrenheitToCelsius(result.current.temperature_2m);
        const updatedWeather = {
          tempC: temp,
          code: result.current.weather_code,
          fetchedAt: Date.now(),
        };
        onRefetchSuccess(location.id, updatedWeather);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof TypeError) {
          onRefetchError(location.id, 'Connection lost. Please check your internet and try again.');
        } else if (error instanceof Error) {
          onRefetchError(location.id, error.message);
        } else {
          onRefetchError(location.id, 'Undefined error. Try again later');
        }
      }
    }

    getWeather();
    return () => controller.abort();
  }, [
    location.status,
    location.units,
    location.id,
    location.latitude,
    location.longitude,
    onRefetchError,
    onRefetchSuccess,
  ]);

  const weather = location.weather;
  if (!weather) return <div>Cannot get data {location.name}</div>;
  const temperature =
    location.units === 'metric' ? weather.tempC : celsiusToFahrenheit(weather.tempC);

  return (
    <div>
      <h3>{location.name}</h3>
      <p>
        {temperature} {location.units === 'metric' ? '℃' : '℉'}
      </p>
      <p>
        {location.weather?.fetchedAt && new Date(location.weather?.fetchedAt).toLocaleDateString()}
      </p>
      <button onClick={() => props.onRemove(location.id)}>Remove</button>
      <button disabled={location.status === 'loading'} onClick={() => props.onRefetch(location.id)}>
        Refetch
      </button>
      {location.status === 'loading' && <output>Loading...</output>}
      {location.status === 'error' && <div role="alert">{location.error}</div>}
    </div>
  );
};

export default SavedLocationItem;
