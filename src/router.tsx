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
import { validateCharacterSearch } from './utils/validateCharacterSearch';
import { parseCharacterId } from './utils/parseCharacterId';

const rootRoute = createRootRoute({
  component: () => (
    <div className="bg-(--bg-surface) max-w-[1200px] mx-auto px-[30px]">
      <header className="flex flex-col gap-y-4 p-4">
        <nav>
          <ul className="flex gap-x-4 justify-center">
            <li>
              <Link
                className="inline-flex items-center justify-center px-2 py-1 border rounded-lg border-solid hover:text-(--text-hover) hover:border-(--border-hover)"
                to="/"
                search={{ page: 1 }}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                className="inline-flex items-center justify-center px-2 py-1 border rounded-lg border-solid hover:text-(--text-hover) hover:border-(--border-hover)"
                to="/about"
              >
                About
              </Link>
            </li>
          </ul>
        </nav>
        <Search />
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  ),
  notFoundComponent: () => <NotFound />,
});

const homeLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_home',
  validateSearch: validateCharacterSearch,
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
    parse: parseCharacterId,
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

const basepath = import.meta.env.BASE_URL === '/' ? undefined : import.meta.env.BASE_URL;

export const router = createRouter({ routeTree, basepath });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
