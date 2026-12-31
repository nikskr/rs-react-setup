import { Outlet } from '@tanstack/react-router';
import Header from '../components/Header';
import { useProducts, type ProductsState } from '../hooks/useProducts';

const RootLayout = () => {
  const state: ProductsState = useProducts();

  return (
    <div className="app-layout">
      <Header />
      <main>
        <h1>Mini-shop</h1>
        {state.status === 'loading' && <output>Loading...</output>}
        {state.status === 'error' && <div role="alert">{state.message}</div>}
        {state.status === 'success' && <Outlet />}
      </main>
    </div>
  );
};

export default RootLayout;
