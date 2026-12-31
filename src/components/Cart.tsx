import { useCartStore } from '../store/store';
import CartRow from './CartRow';

const Cart = () => {
  const cartItems = useCartStore((state) => state.items);

  return (
    <div>
      {cartItems.length > 0 ? (
        <div>
          <ul className="cart-list">
            {cartItems.map(({ id }) => (
              <CartRow key={id} id={id} />
            ))}
          </ul>
        </div>
      ) : (
        <div>Cart is empty</div>
      )}
    </div>
  );
};

export default Cart;
