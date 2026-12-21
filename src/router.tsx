import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  notFound,
  Outlet,
} from '@tanstack/react-router';
import About from './pages/About';
import Home from './pages/Home/Home';
import NotFound from './pages/NotFound';
import { fetchCharacters } from './api/fetchCharacters';
import Loader from './components/Loader/Loader';
import ErrorComponent from './components/ErrorComponent/ErrorComponent';
import Search from './components/Search/Search';
import { fetchCharacter } from './api/fetchCharacter';
import CharacterNotFound from './components/CharacterNotFound/CharacterNotFound';
import CharacterDetail from './components/CharacterDetail/CharacterDetail';

interface HomeSearch {
  page: number;
  search?: string;
}

const rootRoute = createRootRoute({
  component: () => (
    <>
      <header>
        <nav>
          <ul>
            <li>
              <Link to="/" search={{ page: 1 }}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/about">About</Link>
            </li>
          </ul>
        </nav>
        <Search />
      </header>
      <main>
        <Outlet />
      </main>
    </>
  ),
  notFoundComponent: () => <NotFound />,
});

const homeLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_home',
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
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
  },
  loaderDeps: ({ search: { page, search } }) => ({
    page,
    search,
  }),

  loader: ({ deps, abortController }) =>
    fetchCharacters({
      page: deps.page,
      signal: abortController.signal,
      name: deps.search,
    }),
  pendingComponent: Loader,
  errorComponent: ErrorComponent,
  component: () => <Home />,
});

const indexRoute = createRoute({
  getParentRoute: () => homeLayoutRoute,
  path: '/',
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: () => <About />,
});

const characterRoute = createRoute({
  getParentRoute: () => homeLayoutRoute,
  path: '$id',
  params: {
    parse: (params) => {
      if (!/^[1-9]\d*$/u.test(params.id)) {
        throw notFound({ routeId: rootRoute.id });
      }
      return { id: Number(params.id) };
    },
    stringify: ({ id }) => ({ id: String(id) }),
  },
  loader: async ({ params: { id }, abortController }) => {
    const character = await fetchCharacter({
      id: id,
      signal: abortController.signal,
    });

    if (!character) {
      throw notFound();
    }

    return character;
  },
  pendingComponent: Loader,
  notFoundComponent: CharacterNotFound,
  component: CharacterDetail,
});

export const routeTree = rootRoute.addChildren([
  homeLayoutRoute.addChildren([indexRoute, characterRoute]),
  aboutRoute,
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
