import { selectSortedIds, useCartStore } from '../store/store';
import CartRow from './CartRow';
import CartSummary from './CartSummary';
import { useShallow } from 'zustand/shallow';

const Cart = () => {
  const sortedIds = useCartStore(useShallow(selectSortedIds));

  return (
    <div>
      {sortedIds.length > 0 ? (
        <div>
          <ul>
            {sortedIds.map((id) => (
              <CartRow key={id} id={id} />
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
