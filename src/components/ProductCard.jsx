import { Link } from 'react-router-dom';
import { formatPrice } from '../utils.js';
import common from '../ui/common.module.css';
import styles from './ProductCard.module.css';

export default function ProductCard({
  product,
  quantityInCart,
  onAdd,
  onIncrease,
  onDecrease
}) {
  const isAvailable = product.isActive && product.stock > 0;
  const inCart = quantityInCart > 0;
  const actionLabel = product.isActive
    ? product.stock > 0
      ? inCart
        ? 'В корзине'
        : 'В корзину'
      : 'Нет в наличии'
    : 'Нет в продаже';
  const canIncrease = isAvailable && quantityInCart < product.stock;
  const canDecrease = quantityInCart > 1;
  const buttonClassName = inCart
    ? `${common.primaryButton} ${common.inCartButton}`
    : common.primaryButton;

  return (
    <article className={styles.card}>
      <Link to={`/products/${product.id}`} className={styles.imageLink}>
        <img className={styles.image} src={product.imageUrl} alt={product.name} loading="lazy" />
      </Link>
      <div className={styles.body}>
        <div>
          <p className={`${common.muted} ${common.small}`}>{product.category}</p>
          <h3>{product.name}</h3>
          <p className={styles.description}>{product.shortDescription}</p>
        </div>
        <div className={styles.footer}>
          <div>
            <strong className={styles.price}>{formatPrice(product.price)}</strong>
            <span className={`${styles.stock} ${!isAvailable ? styles.outOfStock : ''}`}>
              В наличии: {product.stock}
            </span>
          </div>
          <div className={styles.actions}>
            {inCart ? (
              <Link to="/cart" className={buttonClassName}>
                В корзине
              </Link>
            ) : (
              <button
                className={buttonClassName}
                type="button"
                onClick={() => onAdd(product)}
                disabled={!isAvailable}
              >
                {actionLabel}
              </button>
            )}
            {inCart && (
              <div className={styles.counter} aria-label={`Количество ${product.name}`}>
                <button type="button" onClick={() => onDecrease(product.id)} disabled={!canDecrease}>
                  -
                </button>
                <span>{quantityInCart}</span>
                <button type="button" onClick={() => onIncrease(product)} disabled={!canIncrease}>
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
