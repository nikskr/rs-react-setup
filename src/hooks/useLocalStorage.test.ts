import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const isString = (val: unknown): val is string => typeof val === 'string';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initialValue when storage is empty and updates storage on change', () => {
    const { result } = renderHook(() => useLocalStorage('units', 'metric'));

    expect(result.current[0]).toBe('metric');

    act(() => {
      result.current[1]('imperial');
    });

    expect(result.current[0]).toBe('imperial');
    expect(window.localStorage.getItem('units')).toBe('"imperial"');
  });

  it('reads existing valid value from localStorage', () => {
    window.localStorage.setItem('units', JSON.stringify('imperial'));

    const { result } = renderHook(() => useLocalStorage('units', 'metric', isString));

    expect(result.current[0]).toBe('imperial');
  });

  it('falls back to initialValue on corrupted JSON or failed validation', () => {
    window.localStorage.setItem('units', '{broken-json');
    const { result: corruptResult } = renderHook(() => useLocalStorage('units', 'metric'));
    expect(corruptResult.current[0]).toBe('metric');

    window.localStorage.setItem('units', JSON.stringify(12345));
    const { result: invalidResult } = renderHook(() =>
      useLocalStorage('units', 'metric', isString),
    );
    expect(invalidResult.current[0]).toBe('metric');
  });
});
