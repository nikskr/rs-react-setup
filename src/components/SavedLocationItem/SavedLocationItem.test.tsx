import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SavedLocationItem from './SavedLocationItem';
import { fetchForecastData } from '../../api/fetchForecastData';
import type { SavedLocation } from '../../types/types';

vi.mock('../../api/fetchForecastData');

const baseLocation: SavedLocation = {
  id: '1',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  status: 'success',
  error: '',
  weather: { tempC: 20, code: 0, fetchedAt: 1700000000000 },
};

describe('SavedLocationItem', () => {
  const onRemove = vi.fn();
  const onRefetch = vi.fn();
  const onRefetchSuccess = vi.fn();
  const onRefetchError = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders temperature in metric and imperial units', () => {
    const { rerender } = render(
      <SavedLocationItem
        location={baseLocation}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );
    expect(screen.getByText('20 ℃')).toBeInTheDocument();

    rerender(
      <SavedLocationItem
        location={{ ...baseLocation, units: 'imperial' }}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );
    expect(screen.getByText('68 ℉')).toBeInTheDocument();
  });

  it('calls onRemove and onRefetch when buttons are clicked', async () => {
    const user = userEvent.setup();
    render(
      <SavedLocationItem
        location={baseLocation}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );

    await user.click(screen.getByRole('button', { name: /remove/i }));
    expect(onRemove).toHaveBeenCalledWith('1');

    await user.click(screen.getByRole('button', { name: /refetch/i }));
    expect(onRefetch).toHaveBeenCalledWith('1');
  });

  it('renders error alert and fallback message when weather is missing', () => {
    const { rerender } = render(
      <SavedLocationItem
        location={{ ...baseLocation, status: 'error', error: 'Failed' }}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');

    rerender(
      <SavedLocationItem
        location={{ ...baseLocation, weather: undefined }}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );
    expect(screen.getByText('Cannot get data Paris')).toBeInTheDocument();
  });

  it('fetches updated weather on loading status and handles success/error outcomes', async () => {
    vi.mocked(fetchForecastData).mockResolvedValueOnce({
      current: { temperature_2m: 68, weather_code: 1 },
    } as Awaited<ReturnType<typeof fetchForecastData>>);

    const { rerender } = render(
      <SavedLocationItem
        location={{ ...baseLocation, units: 'imperial', status: 'loading' }}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
    await waitFor(() =>
      expect(onRefetchSuccess).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ tempC: 20, code: 1 }),
      ),
    );

    vi.mocked(fetchForecastData).mockRejectedValueOnce(new TypeError('Offline'));
    rerender(
      <SavedLocationItem
        location={{ ...baseLocation, id: '2', status: 'loading' }}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );
    await waitFor(() =>
      expect(onRefetchError).toHaveBeenCalledWith(
        '2',
        'Connection lost. Please check your internet and try again.',
      ),
    );

    vi.mocked(fetchForecastData).mockRejectedValueOnce(new Error('HTTP 500'));
    rerender(
      <SavedLocationItem
        location={{ ...baseLocation, id: '3', status: 'loading' }}
        onRemove={onRemove}
        onRefetch={onRefetch}
        onRefetchSuccess={onRefetchSuccess}
        onRefetchError={onRefetchError}
      />,
    );
    await waitFor(() => expect(onRefetchError).toHaveBeenCalledWith('3', 'HTTP 500'));
  });
});
