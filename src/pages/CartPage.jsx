import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { decreaseQuantity, increaseQuantity, removeItem } from '../store/cartSlice.js';
import { selectCartCount, selectCartItemsDetailed, selectCartTotal } from '../store/selectors.js';
import common from '../ui/common.module.css';
import { formatPrice } from '../utils.js';
import styles from './CartPage.module.css';

export default function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItemsDetailed);
  const total = useSelector(selectCartTotal);
  const cartCount = useSelector(selectCartCount);

  if (cartCount === 0) {
    return (
      <section className={common.emptyState}>
        <h1>Корзина пуста</h1>
        <p>Добавьте товары из каталога, чтобы перейти к оформлению заказа.</p>
        <Link className={`${common.primaryButton} ${common.asLink}`} to="/">
          Перейти в каталог
        </Link>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className={common.emptyState}>
        <h1>Загружаем товары…</h1>
        <p className={common.muted}>Обновляем данные корзины из микросервиса товаров.</p>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <div>
        <p className={common.eyebrow}>Корзина</p>
        <h1>Ваш заказ</h1>
        <div className={styles.list}>
          {items.map((item) => (
            <article className={styles.item} key={item.id}>
              <img className={styles.itemImage} src={item.imageUrl} alt={item.name} />
              <div className={styles.itemInfo}>
                <h2>{item.name}</h2>
                <p>{item.shortDescription}</p>
                <button
                  className={common.linkButton}
                  type="button"
                  onClick={() => dispatch(removeItem(item.id))}
                >
                  Удалить
                </button>
              </div>
              <div className={styles.quantityControl} aria-label={`Количество ${item.name}`}>
                <button
                  type="button"
                  onClick={() => dispatch(decreaseQuantity(item.id))}
                  aria-label="Уменьшить"
                  disabled={item.quantity <= 1}
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    dispatch(increaseQuantity({ productId: item.id, maxQuantity: item.stock }))
                  }
                  aria-label="Увеличить"
                  disabled={item.quantity >= item.stock}
                >
                  +
                </button>
              </div>
              <strong className={styles.price}>{formatPrice(item.price * item.quantity)}</strong>
            </article>
          ))}
        </div>
      </div>
      <aside className={common.summaryPanel}>
        <h2>Итого</h2>
        <dl className={common.summaryList}>
          <div className={common.summaryRow}>
            <dt>Товары</dt>
            <dd>{cartCount}</dd>
          </div>
          <div className={common.summaryRow}>
            <dt>Стоимость</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
          <div className={common.summaryRow}>
            <dt>Доставка</dt>
            <dd>Бесплатно</dd>
          </div>
        </dl>
        <Link className={`${common.primaryButton} ${common.asLink} ${common.wide}`} to="/checkout">
          Оформить заказ
        </Link>
      </aside>
    </section>
  );
}
