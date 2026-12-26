import Cart from './components/Cart';
import Header from './components/Header';
import ProductList from './components/ProductList';
import { ThemeProvider } from './context/ThemeContext';

export function App() {
  return (
    <ThemeProvider>
      <Header />
      <main>
        <h1>Mini-shop</h1>
        <Cart />
        <ProductList />
      </main>
    </ThemeProvider>
  );
}
