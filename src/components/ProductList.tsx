import { useProducts, type ProductsState } from '../hooks/useProducts';
import ProductCard from './ProductCard';

const ProductList = () => {
  const state: ProductsState = useProducts();

  if (state.status === 'error') {
    return <div role="alert">{state.message}</div>;
  }

  if (state.status === 'loading') {
    return <output>Loading...</output>;
  }

  return (
    <div>
      <h2>Products</h2>
      <ul className="product-list">
        {state.products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductList;
