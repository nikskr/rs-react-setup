import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import Header from './components/Header';
import ProductList from './components/ProductList';
import Cart from './components/Cart';

const rootRoute = createRootRoute({
  component: () => (
    <div className="app-layout">
      <Header />
      <main>
        <h1>Mini-shop</h1>
        <Outlet />
      </main>
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ProductList,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: Cart,
});

const routeTree = rootRoute.addChildren([indexRoute, cartRoute]);

export const router = createRouter({
  routeTree,
  history: createHashHistory(),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
