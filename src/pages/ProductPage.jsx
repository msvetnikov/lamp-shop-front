import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useParams } from 'react-router-dom';
import { addItem } from '../store/cartSlice.js';
import { fetchProductById } from '../store/productsSlice.js';
import { selectProductById, selectProductsError, selectProductsStatus } from '../store/selectors.js';
import common from '../ui/common.module.css';
import { formatPrice } from '../utils.js';
import styles from './ProductPage.module.css';

export default function ProductPage() {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const product = useSelector((state) => selectProductById(state, productId));
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);

  useEffect(() => {
    if (!product && productId) {
      dispatch(fetchProductById(productId));
    }
  }, [dispatch, product, productId]);

  const specs = useMemo(() => {
    if (!product) return [];
    return [
      `SKU: ${product.sku}`,
      product.isActive ? 'В продаже' : 'Снят с продажи',
      `Остаток: ${product.stock} шт.`
    ];
  }, [product]);

  if (status === 'loading' && !product) {
    return (
      <section className={common.emptyState}>
        <h1>Загружаем товар…</h1>
        <p className={common.muted}>Данные приходят из микросервиса товаров.</p>
      </section>
    );
  }

  if (status === 'failed' && !product) {
    return (
      <section className={common.emptyState}>
        <h1>Не удалось загрузить товар</h1>
        <p className={common.muted}>{error}</p>
        <Link to="/" className={common.textLink}>
          Вернуться в каталог
        </Link>
      </section>
    );
  }

  if (!product) {
    return <Navigate to="/" replace />;
  }

  const isAvailable = product.isActive && product.stock > 0;

  return (
    <section className={styles.page}>
      <div className={styles.gallery}>
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div className={styles.details}>
        <Link to="/" className={common.textLink}>
          Назад в каталог
        </Link>
        <p className={common.eyebrow}>{product.category}</p>
        <h1>{product.name}</h1>
        <p className={common.lead}>{product.description || 'Описание отсутствует.'}</p>
        <div className={styles.meta}>
          <span className={styles.metaItem}>Артикул: {product.sku}</span>
          <span className={styles.metaItem}>В наличии: {product.stock}</span>
          <span className={styles.metaItem}>{product.isActive ? 'В продаже' : 'Снят с продажи'}</span>
        </div>
        <div className={styles.buyPanel}>
          <strong className={styles.price}>{formatPrice(product.price)}</strong>
          <button
            className={common.primaryButton}
            type="button"
            onClick={() =>
              dispatch(addItem({ productId: product.id, maxQuantity: product.stock }))
            }
            disabled={!isAvailable}
          >
            {isAvailable ? 'Добавить в корзину' : 'Нет в наличии'}
          </button>
        </div>
        <div>
          <h2>Характеристики</h2>
          <ul className={styles.specsList}>
            {specs.map((spec) => (
              <li key={spec} className={styles.metaItem}>
                {spec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
