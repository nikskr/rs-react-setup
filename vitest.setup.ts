// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { beforeEach, vi } from 'vitest';

vi.mock('zustand');

const createMatchMediaMock = (matches: boolean): MediaQueryList => ({
  matches,
  media: '(prefers-color-scheme: dark)',
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
});

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  window.matchMedia = vi.fn(() => createMatchMediaMock(false));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
