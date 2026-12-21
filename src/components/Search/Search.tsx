import { useNavigate, useSearch } from '@tanstack/react-router';

const Search = () => {
  const navigate = useNavigate();
  const { search } = useSearch({
    strict: false,
  });
  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const query = String(formData.get('query') ?? '').trim();

    navigate({
      to: '/',
      search: { search: query || undefined, page: 1 },
    });
  }

  function handleReset() {
    navigate({
      to: '/',
      search: { page: 1, search: undefined },
    });
  }
  return (
    <search>
      <form onSubmit={handleSearchSubmit}>
        <label htmlFor="search">Search characters</label>
        <input
          key={search ?? ''}
          type="search"
          id="search"
          name="query"
          placeholder="Enter character name..."
          defaultValue={search ?? ''}
        />
        <button type="submit">Search</button>
        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </form>
    </search>
  );
};

export default Search;
