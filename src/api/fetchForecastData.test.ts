import { fetchForecastData } from './fetchForecastData';

describe('fetchForecastData', () => {
  const signal = new AbortController().signal;
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches metric forecast without temperature_unit and imperial with fahrenheit', async () => {
    const fakeResponse = { current: { temperature_2m: 20, weather_code: 0 } };
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => fakeResponse,
    });

    const metricRes = await fetchForecastData(48.85, 2.35, 'metric', signal);
    expect(metricRes).toEqual(fakeResponse);
    expect(mockFetch.mock.calls[0][0]).not.toContain('temperature_unit=fahrenheit');

    await fetchForecastData(48.85, 2.35, 'imperial', signal);
    expect(mockFetch.mock.calls[1][0]).toContain('temperature_unit=fahrenheit');
  });

  it('throws an error when response is not ok', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false });

    await expect(fetchForecastData(48.85, 2.35, 'metric', signal)).rejects.toThrow(
      'Request for forecast failed',
    );
  });
});
