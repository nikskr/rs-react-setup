import { selectCartTotalPrice, useCartStore } from '../store/store';
import { formatPrice } from '../utils/formatPrice';

const CartSummary = () => {
    const clearCart = useCartStore((s) => s.clearCart);
    const totalPrice = useCartStore(selectCartTotalPrice);
    return (
        <div>
            <p>Total: {formatPrice(totalPrice)}</p>
            <button type="button" onClick={() => clearCart()}>
                Clear cart
            </button>
        </div>
    );
};

export default CartSummary;
