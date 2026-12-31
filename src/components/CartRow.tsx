import { useCartStore } from '../store/store';
import { formatPrice } from '../utils/formatPrice';

type CartRowProps = {
  id: number;
};

const CartRow = ({ id }: CartRowProps) => {
  const productItem = useCartStore((s) => s.products.find((product) => product.id === id));
  const cartItem = useCartStore((s) => s.items.find((item) => item.id === id));
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  if (!productItem || !cartItem) return null;

  return (
    <li className="cart-row">
      <p>
        {productItem.title} - {formatPrice(productItem.price)} x {cartItem.quantity}
      </p>
      <div className="cart-controllers">
        <button
          type="button"
          aria-label={`Add one ${productItem.title} to cart`}
          onClick={() => updateQuantity(cartItem.id, 1)}
        >
          +
        </button>
        <button
          type="button"
          aria-label={`Remove one ${productItem.title} from cart`}
          disabled={!cartItem.quantity}
          onClick={() => updateQuantity(cartItem.id, -1)}
        >
          -
        </button>
        <button
          type="button"
          aria-label={`Remove ${productItem.title} from cart entirely`}
          onClick={() => removeItem(cartItem.id)}
        >
          Remove
        </button>
      </div>
    </li>
  );
};

export default CartRow;
