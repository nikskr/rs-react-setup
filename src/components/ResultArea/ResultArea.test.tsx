import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ResultArea from './ResultArea';
import type { SearchResult } from '../../types/types';

const sampleData: SearchResult = {
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  temperature: 22,
  units: 'metric',
  code: 0,
  fetchedAt: 1700000000,
};

describe('ResultArea', () => {
  it('renders idle, loading, error, and empty-data states', () => {
    const onSave = vi.fn();
    const { rerender, container } = render(
      <ResultArea status="idle" data={undefined} fetchError="" onSave={onSave} />,
    );
    expect(screen.getByText('Enter location to get forecast')).toBeInTheDocument();

    rerender(<ResultArea status="loading" data={undefined} fetchError="" onSave={onSave} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading...');

    rerender(
      <ResultArea status="error" data={undefined} fetchError="City not found" onSave={onSave} />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('City not found');

    rerender(<ResultArea status="success" data={undefined} fetchError="" onSave={onSave} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders temperature in metric/imperial and calls onSave on button click', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    const { rerender } = render(
      <ResultArea status="success" data={sampleData} fetchError="" onSave={onSave} />,
    );
    expect(screen.getByText('22 ℃')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save/i }));
    expect(onSave).toHaveBeenCalledWith(sampleData);

    const imperialData: SearchResult = { ...sampleData, units: 'imperial', temperature: 72 };
    rerender(<ResultArea status="success" data={imperialData} fetchError="" onSave={onSave} />);
    expect(screen.getByText('72 ℉')).toBeInTheDocument();
  });
});
