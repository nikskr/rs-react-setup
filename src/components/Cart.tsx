import { selectSortedIds, useCartStore } from '../store/store';
import CartRow from './CartRow';
import { useShallow } from 'zustand/shallow';

const Cart = () => {
  const sortedIds = useCartStore(useShallow(selectSortedIds));

  return (
    <div>
      {sortedIds.length > 0 ? (
        <div>
          <ul className="cart-list">
            {sortedIds.map((id) => (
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
