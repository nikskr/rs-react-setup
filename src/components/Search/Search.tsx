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
      <form
        className="flex flex-wrap gap-x-4 justify-center items-center"
        onSubmit={handleSearchSubmit}
      >
        <div>
          <label htmlFor="search" className="mr-2">
            Search characters
          </label>
          <input
            className="bg-(--bg-surface-inverse) placeholder:text-gray-500 px-2 py-1 text-sky-700 border border-sky-700 rounded-lg"
            key={search ?? ''}
            type="search"
            id="search"
            name="query"
            placeholder="Enter character name..."
            defaultValue={search ?? ''}
          />
        </div>
        <div className="flex gap-4">
          <button
            className="py-1 px-2 hover:cursor-pointer hover:border-(--border-hover) hover:text-(--text-hover) border border-(--border-primary) rounded-lg"
            type="submit"
          >
            Search
          </button>
          <button
            className="py-1 px-2 hover:cursor-pointer hover:border-(--border-hover) hover:text-(--text-hover) border border-(--border-primary) rounded-lg"
            type="button"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </form>
    </search>
  );
};

export default Search;
