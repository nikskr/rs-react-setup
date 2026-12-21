import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  type AnyRoute,
} from '@tanstack/react-router';
import { render, type RenderOptions } from '@testing-library/react';

interface RenderWithRouterOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
  routeTree?: AnyRoute;
}

export async function renderWithRouter(
  ui: React.ReactElement | null,
  { initialEntries = ['/'], routeTree, ...renderOptions }: RenderWithRouterOptions = {},
) {
  let treeToUse = routeTree;

  if (!treeToUse) {
    const rootRoute = createRootRoute();
    const indexRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: '/',
      component: () => ui,
    });
    treeToUse = rootRoute.addChildren([indexRoute]);
  }

  const router = createRouter({
    routeTree: treeToUse,
    history: createMemoryHistory({ initialEntries }),
    defaultPendingMinMs: 0,
  });

  await router.load();

  return {
    router,
    ...render(<RouterProvider router={router} />, renderOptions),
  };
}
