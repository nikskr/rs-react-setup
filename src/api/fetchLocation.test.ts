import { fetchLocation } from './fetchLocation';

describe('fetchLocation', () => {
  const signal = new AbortController().signal;
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns parsed coordinates and city name on valid response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{ latitude: 48.85, longitude: 2.35, name: 'Paris' }],
      }),
    });

    const result = await fetchLocation('Paris', signal);

    expect(result).toEqual({ latitude: 48.85, longitude: 2.35, name: 'Paris' });
  });

  it('throws appropriate errors on HTTP failure, missing results, or invalid coordinates', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false });
    await expect(fetchLocation('Paris', signal)).rejects.toThrow('Request for coordinates failed');

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    });
    await expect(fetchLocation('Unknown', signal)).rejects.toThrow('City with this name not found');

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{ latitude: 'bad', longitude: 2.35, name: 'Paris' }],
      }),
    });
    await expect(fetchLocation('Paris', signal)).rejects.toThrow('Coordinates are not valid');
  });
});
