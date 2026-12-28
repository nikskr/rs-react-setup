import { useCartStore } from '../store/store';
import { formatPrice } from '../utils/formatPrice';

type CartRowProps = {
  id: number;
};

const CartRow = ({ id }: CartRowProps) => {
  const item = useCartStore((s) => s.items[id]);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  if (!item) return null;

  return (
    <li className="cart-row">
      <p>
        {item.title} - {formatPrice(item.price)} x {item.quantity}
      </p>
      <div className="cart-controllers">
        <button
          type="button"
          aria-label={`Add one ${item.title} to cart`}
          onClick={() => updateQuantity(item.id, 1)}
        >
          +
        </button>
        <button
          type="button"
          aria-label={`Remove one ${item.title} from cart`}
          disabled={!item.quantity}
          onClick={() => updateQuantity(item.id, -1)}
        >
          -
        </button>
        <button
          type="button"
          aria-label={`Remove ${item.title} from cart entirely`}
          onClick={() => removeItem(item.id)}
        >
          Remove
        </button>
      </div>
    </li>
  );
};

export default CartRow;
