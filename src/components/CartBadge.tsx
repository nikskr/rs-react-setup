import { selectCartItemsCount, useCartStore } from '../store/store';

const CartBadge = () => {
  const itemsCount = useCartStore(selectCartItemsCount);
  if (itemsCount === 0) {
    return null;
  }

  return (
    <div className="cart-badge">
      <span className="sr-only">Items in cart: </span>
      {itemsCount}
    </div>
  );
};

export default CartBadge;
