import { getRouteApi } from '@tanstack/react-router';
import Pagination from '../components/Pagination/Pagination';

const routeApi = getRouteApi('/');

const Home = () => {
  const data = routeApi.useLoaderData();
  const { page } = routeApi.useSearch();
  const characters = data.results;

  return (
    <div>
      {characters.length === 0 ? (
        <h1>No characters found</h1>
      ) : (
        <>
          <h1>Character catalog</h1>
          <ul>
            {characters.map((character) => (
              <li key={character.id}>{character.name}</li>
            ))}
          </ul>
          <Pagination pages={data.info.pages} page={page} />
        </>
      )}
    </div>
  );
};

export default Home;
