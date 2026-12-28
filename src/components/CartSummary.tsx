import { selectCartTotalPrice, useCartStore } from '../store/store';
import { formatPrice } from '../utils/formatPrice';
import CartBadge from './CartBadge';

const CartSummary = () => {
  const clearCart = useCartStore((s) => s.clearCart);
  const totalPrice = useCartStore(selectCartTotalPrice);

  return (
    <section className="cart-summary" aria-label="Cart summary">
      <CartBadge />
      <p>Total: {formatPrice(totalPrice)}</p>
      <button type="button" onClick={() => clearCart()}>
        Clear cart
      </button>
    </section>
  );
};

export default CartSummary;
