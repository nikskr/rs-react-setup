interface HomeSearch {
  page: number;
  search?: string;
}

export const validateCharacterSearch = (search: Record<string, unknown>): HomeSearch => {
  const rawPage = Number(search.page);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const searchQuery =
    typeof search.search === 'string' && search.search.trim().length > 0
      ? search.search
      : undefined;

  return {
    page,
    search: searchQuery,
  };
};
