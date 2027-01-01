import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createMatchMediaMock } from '../test/mocks';
import { ThemeProvider, useTheme } from './ThemeContext';

function ThemeConsumer() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span>Theme: {theme}</span>
      <button type="button" onClick={toggleTheme}>
        Toggle theme
      </button>
    </div>
  );
}

describe('ThemeContext', () => {
  it('defaults to light theme when prefers-color-scheme is not dark', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByText('Theme: light')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('starts in dark theme when prefers-color-scheme: dark matches', () => {
    vi.mocked(window.matchMedia).mockReturnValue(createMatchMediaMock(true));

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByText('Theme: dark')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('falls back to light theme when window.matchMedia is unavailable', () => {
    Reflect.deleteProperty(window, 'matchMedia');

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByText('Theme: light')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('toggles between light and dark themes and updates data-theme on <html>', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>,
    );

    const toggleButton = screen.getByRole('button', { name: /toggle theme/iu });

    await user.click(toggleButton);
    expect(screen.getByText('Theme: dark')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');

    await user.click(toggleButton);
    expect(screen.getByText('Theme: light')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('throws an error when useTheme is called outside ThemeProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<ThemeConsumer />)).toThrow('useTheme must be used within a ThemeProvider');
  });
});
