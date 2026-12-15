import { renderHook, waitFor } from '@testing-library/react';
import { useForecastData } from './useForecastData';
import { fetchLocation } from '../api/fetchLocation';
import { fetchForecastData } from '../api/fetchForecastData';

vi.mock('../api/fetchLocation');
vi.mock('../api/fetchForecastData');

describe('useForecastData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('stays idle when city is empty', () => {
    const { result } = renderHook(() => useForecastData('', 'metric'));

    expect(result.current).toEqual({ status: 'idle', data: undefined, fetchError: '' });
    expect(fetchLocation).not.toHaveBeenCalled();
  });

  it('loads location and forecast data on valid city', async () => {
    vi.mocked(fetchLocation).mockResolvedValueOnce({
      name: 'Paris',
      latitude: 48.85,
      longitude: 2.35,
    } as Awaited<ReturnType<typeof fetchLocation>>);

    vi.mocked(fetchForecastData).mockResolvedValueOnce({
      current: { temperature_2m: 21, weather_code: 0 },
    } as Awaited<ReturnType<typeof fetchForecastData>>);

    const { result } = renderHook(() => useForecastData('Paris', 'metric'));

    await waitFor(() => expect(result.current.status).toBe('success'));

    expect(result.current.data).toMatchObject({
      name: 'Paris',
      latitude: 48.85,
      longitude: 2.35,
      units: 'metric',
      temperature: 21,
      code: 0,
    });
    expect(result.current.fetchError).toBe('');
  });

  it('handles network TypeError, Error instances, and unknown errors', async () => {
    vi.mocked(fetchLocation).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { result: netErr } = renderHook(() => useForecastData('Paris', 'metric'));
    await waitFor(() => expect(netErr.current.status).toBe('error'));
    expect(netErr.current.fetchError).toBe(
      'Connection lost. Please check your internet and try again.',
    );

    vi.mocked(fetchLocation).mockRejectedValueOnce(new Error('City not found'));
    const { result: apiErr } = renderHook(() => useForecastData('Unknown', 'metric'));
    await waitFor(() => expect(apiErr.current.status).toBe('error'));
    expect(apiErr.current.fetchError).toBe('City not found');

    vi.mocked(fetchLocation).mockRejectedValueOnce('weird failure');
    const { result: unknownErr } = renderHook(() => useForecastData('Mars', 'metric'));
    await waitFor(() => expect(unknownErr.current.status).toBe('error'));
    expect(unknownErr.current.fetchError).toBe('Undefined error. Try again later');
  });
});
