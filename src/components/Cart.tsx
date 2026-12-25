import { selectSortedList, useCartStore } from '../store/store';
import { formatPrice } from '../utils/formatPrice';
import CartSummary from './CartSummary';
import { useShallow } from 'zustand/shallow';

const Cart = () => {
  const items = useCartStore(useShallow(selectSortedList));
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div>
      {items.length > 0 ? (
        <div>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <div>
                  <p>
                    {item.title} - {formatPrice(item.price)} x {item.quantity}
                  </p>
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
            ))}
          </ul>
          <CartSummary />
        </div>
      ) : (
        <div>Cart is empty</div>
      )}
    </div>
  );
};

export default Cart;
