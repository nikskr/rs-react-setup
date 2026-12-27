// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { beforeEach, vi } from 'vitest';
import { createMatchMediaMock } from './src/test/mocks';

vi.mock('zustand');

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  window.matchMedia = vi.fn(() => createMatchMediaMock(false));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
