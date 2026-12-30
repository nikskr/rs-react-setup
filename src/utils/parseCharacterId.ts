import { notFound } from '@tanstack/react-router';

export function parseCharacterId(params: { id: string }): { id: number } {
  if (!/^[1-9]\d*$/u.test(params.id)) {
    throw notFound({ routeId: '__root__' });
  }
  return { id: Number(params.id) };
}
