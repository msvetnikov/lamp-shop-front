import { Minus, Plus, Trash2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { decreaseQuantity, increaseQuantity } from '../store/cartSlice.js';

export default function Quantity({ product, quantity }) {
  const dispatch = useDispatch();
  return (
    <div className="quantity" role="group" aria-label={'Количество — ' + product.name}>
      <button type="button" aria-label={quantity === 1 ? 'Удалить из корзины' : 'Уменьшить количество'}
        onClick={() => dispatch(decreaseQuantity(product.id))}>
        {quantity === 1 ? <Trash2 size={16} /> : <Minus size={17} />}
      </button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" aria-label="Увеличить количество" disabled={quantity >= Math.min(product.stock, 9999)}
        onClick={() => dispatch(increaseQuantity({ productId: product.id, maxQuantity: product.stock }))}>
        <Plus size={17} />
      </button>
    </div>
  );
}
