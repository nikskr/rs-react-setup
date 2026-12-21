import { describe, it, expect } from 'vitest';
import { validateCharacterSearch } from './validateCharacterSearch';

describe('validateCharacterSearch', () => {
  it.each([
    {
      scenario: 'missing page defaults to 1',
      input: {},
      expected: { page: 1, search: undefined },
    },
    {
      scenario: 'non-numeric page ("abc") defaults to 1',
      input: { page: 'abc' },
      expected: { page: 1, search: undefined },
    },
    {
      scenario: 'negative page ("-3") defaults to 1',
      input: { page: '-3' },
      expected: { page: 1, search: undefined },
    },
    {
      scenario: 'decimal page ("2.7") floors to 2',
      input: { page: '2.7' },
      expected: { page: 2, search: undefined },
    },
    {
      scenario: 'valid integer string page ("2") parses to 2',
      input: { page: '2' },
      expected: { page: 2, search: undefined },
    },
    {
      scenario: 'blank search string becomes undefined',
      input: { search: '   ' },
      expected: { page: 1, search: undefined },
    },
    {
      scenario: 'valid search string ("rick") is preserved',
      input: { search: 'rick' },
      expected: { page: 1, search: 'rick' },
    },
  ])('$scenario', ({ input, expected }) => {
    expect(validateCharacterSearch(input)).toEqual(expected);
  });
});
