import Cart from './components/Cart';
import Header from './components/Header';
import ProductList from './components/ProductList';

export function App() {
  return (
    <>
      <Header />
      <main>
        <h1>Mini-shop</h1>
        <Cart />
        <ProductList />
      </main>
    </>
  );
}
