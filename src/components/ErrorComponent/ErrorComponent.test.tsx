import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ErrorComponent from './ErrorComponent';

describe('ErrorComponent', () => {
  it('renders the error message when given an Error instance', () => {
    render(<ErrorComponent error={new Error('Network failure')} reset={vi.fn()} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: /something went wrong/iu }),
    ).toBeInTheDocument();
    expect(screen.getByText('Network failure')).toBeInTheDocument();
  });

  it('renders the string directly when given a string error', () => {
    render(<ErrorComponent error="Custom error string" reset={vi.fn()} />);

    expect(screen.getByText('Custom error string')).toBeInTheDocument();
  });

  it('renders the fallback message when given an unknown error value', () => {
    render(<ErrorComponent error={{ code: 500 }} reset={vi.fn()} />);

    expect(screen.getByText('An unexpected error occurred')).toBeInTheDocument();
  });
});
