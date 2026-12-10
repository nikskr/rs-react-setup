import type { Units } from '../types/types';

export function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}
