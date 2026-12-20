import { getRouteApi } from '@tanstack/react-router';

const routeApi = getRouteApi('/');

const Home = () => {
  const data = routeApi.useLoaderData();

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
        </>
      )}
    </div>
  );
};

export default Home;
