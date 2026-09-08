import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { addItem } from '../store/cartSlice.js';
import { formatPrice } from '../utils.js';
import { temperature, temperatureNames } from '../catalog.js';
import ProductImage from './ProductImage.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import Quantity from './Quantity.jsx';
import styles from './ProductCard.module.css';

export default function ProductCard({ product, back, eager }) {
  const dispatch = useDispatch();
  const quantity = useSelector(state => state.cart.items.find(item => item.productId === product.id)?.quantity);
  const light = temperature(product.kelvin);
  return (
    <article className={styles.card}>
      <Link to={'/products/' + product.id} state={{ back }} className={styles.link}>
        <div className={styles.image}>
          {light && <span className={styles[light]}>{temperatureNames[light]}</span>}
          <ProductImage product={product} loading={eager ? 'eager' : 'lazy'} />
        </div>
        <h3>{product.name}</h3>
        <p>{product.shortDescription}</p>
      </Link>
      <FavoriteButton product={product} />
      <div className={styles.bottom}>
        <strong>{formatPrice(product.price)}</strong>
        {quantity ? <Quantity product={product} quantity={quantity} /> :
          <button type="button" className={styles.add} disabled={!product.stock}
            onClick={() => dispatch(addItem({ productId: product.id, maxQuantity: product.stock }))}
            aria-label={product.stock ? 'В корзину — ' + product.name : 'Нет в наличии'}>
            {product.stock ? <><ShoppingCart size={18} /><span>В корзину</span></> : 'Нет в наличии'}
          </button>}
      </div>
    </article>
  );
}
