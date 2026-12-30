import { getRouteApi, Link, Outlet } from '@tanstack/react-router';
import Pagination from '../../components/Pagination/Pagination';

const routeApi = getRouteApi('/_home');

const Home = () => {
  const data = routeApi.useLoaderData();
  const { search, page } = routeApi.useSearch();
  const characters = data.results;

  return (
    <div className="flex justify-between">
      <div>
        {characters.length === 0 ? (
          <h1 className="text-4xl">No characters found</h1>
        ) : (
          <>
            <h1 className="text-4xl mb-5">Character catalog</h1>
            <ul aria-label="Characters">
              {characters.map((character) => (
                <li key={character.id}>
                  <Link
                    className="hover:text-(--text-hover)"
                    to="/$id"
                    params={{ id: character.id }}
                    search={{ search, page }}
                  >
                    {character.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Pagination pages={data.info.pages} page={page} />
          </>
        )}
      </div>
      <div className="flex items-start justify-between gap-4">
        <Outlet />
      </div>
    </div>
  );
};

export default Home;
