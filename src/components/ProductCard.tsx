import type { Product } from '../types/types';
import { selectCartItemQuantity, useCartStore } from '../store/store';
import { formatPrice } from '../utils/formatPrice';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const addItem = useCartStore((s) => s.addItem);
  const quantity = useCartStore(selectCartItemQuantity(product.id));
  return (
    <div className="product-card">
      <img className="product-img" src={product.image} alt={product.title} />
      <h3>{product.title}</h3>

      <div className="product-card-bottom">
        <div>
          <dl>
            <dt>Category:</dt>
            <dd>{product.category}</dd>
            <dt>Description:</dt>
            <dd>{product.description}</dd>
            <dt>Rating:</dt>
            <dd>
              {product.rating.rate} based on {product.rating.count} voices
            </dd>
          </dl>
        </div>
        <div>
          <div>
            <h4>Price</h4>
            <p>{formatPrice(product.price)}</p>
          </div>
          <button type="button" onClick={() => addItem(product.id)}>
            Add to cart
          </button>
        </div>
        <div>In cart: {quantity}</div>
      </div>
    </div>
  );
};

export default ProductCard;
