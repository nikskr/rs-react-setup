import { getRouteApi, Link, Outlet } from '@tanstack/react-router';
import Pagination from '../../components/Pagination/Pagination';
import classes from './Home.module.css';

const routeApi = getRouteApi('/_home');

const Home = () => {
  const data = routeApi.useLoaderData();
  const { search, page } = routeApi.useSearch();
  const characters = data.results;

  return (
    <div className={classes.container}>
      <div className={classes.list}>
        {characters.length === 0 ? (
          <h1>No characters found</h1>
        ) : (
          <>
            <h1>Character catalog</h1>
            <ul aria-label="Characters">
              {characters.map((character) => (
                <li key={character.id}>
                  <Link to="/$id" params={{ id: character.id }} search={{ search, page }}>
                    {character.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Pagination pages={data.info.pages} page={page} />
          </>
        )}
      </div>
      <div className={classes.detail}>
        <Outlet />
      </div>
    </div>
  );
};

export default Home;
