import { createRootRoute, createRoute, createRouter, Link, Outlet } from '@tanstack/react-router';
import About from './pages/About';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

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
      </header>
      <main>
        <Outlet />
      </main>
    </>
  ),
  notFoundComponent: () => <NotFound />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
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
  component: () => <Home />,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: () => <About />,
});

export const routeTree = rootRoute.addChildren([indexRoute, aboutRoute]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
