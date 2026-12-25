import { selectCartItemsCount, useCartStore } from '../store/store';
import '../styles.css';

const CartBadge = () => {
  const itemsCount = useCartStore(selectCartItemsCount);
  if (itemsCount === 0) {
    return null;
  }

  return (
    <div>
      <span className="sr-only">Number of items in the cart -</span>
      {itemsCount}
    </div>
  );
};

export default CartBadge;
