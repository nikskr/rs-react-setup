import { useCartStore, type CartState } from '../store/store';
import type { Product } from '../types/types';
import ProductCard from './ProductCard';

const ProductList = () => {
  const products: Product[] = useCartStore((cartState: CartState) => cartState.products);
  return (
    <div>
      <h2>Products</h2>
      <ul className="product-list">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductList;
