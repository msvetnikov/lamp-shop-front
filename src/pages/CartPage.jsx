import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { removeItem } from '../store/cartSlice.js';
import { fetchProducts } from '../store/productsSlice.js';
import {
  selectCartCount, selectCartItemsDetailed, selectCartTotal, selectCartReady
} from '../store/selectors.js';
import { itemCount } from '../catalog.js';
import { formatPrice } from '../utils.js';
import Quantity from '../components/Quantity.jsx';
import ProductImage from '../components/ProductImage.jsx';
import common from '../ui/common.module.css';
import styles from './CartPage.module.css';

export default function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItemsDetailed);
  const total = useSelector(selectCartTotal);
  const count = useSelector(selectCartCount);
  const ready = useSelector(selectCartReady);
  const status = useSelector(state => state.products.status);

  if (!count) {
    return (
      <section className={common.emptyState}>
        <ShoppingCart size={42} />
        <h1>Корзина пуста</h1>
        <p>Выберите лампы в каталоге, чтобы оформить заказ.</p>
        <Link className={common.primaryButton} to="/">Перейти в каталог</Link>
      </section>
    );
  }
  if (status !== 'succeeded') {
    return (
      <section className={common.emptyState}>
        {status === 'failed' ? (
          <>
            <h2>Не удалось обновить корзину</h2>
            <button className={common.primaryButton} onClick={() => dispatch(fetchProducts())}>Повторить</button>
          </>
        ) : <p role="status">Проверяем наличие…</p>}
      </section>
    );
  }
  return (
    <>
      <Link to="/" className={common.textLink}><ArrowLeft size={17} /> Продолжить покупки</Link>
      <section className={styles.page}>
        <div>
          <h1>Корзина</h1>
          {items.map(item => (
            <article className={styles.item} key={item.id}>
              <div className={styles.photo}><ProductImage product={item} /></div>
              <div className={styles.info}>
                <h2>{item.isActive ? <Link to={'/products/' + item.id}>{item.name}</Link> : item.name}</h2>
                <p>{item.shortDescription}</p>
                {!item.stock ? <span>Товар недоступен</span> : item.quantity > item.stock &&
                  <span>Осталось только {item.stock} шт.</span>}
                {item.quantity > 1 && item.stock > 0 && <p>{formatPrice(item.price)} за шт.</p>}
              </div>
              {item.stock > 0 && <Quantity product={item} quantity={item.quantity} />}
              <strong>{item.stock ? formatPrice(item.price * item.quantity) : '—'}</strong>
              <button className={styles.remove} type="button" aria-label={'Удалить — ' + item.name}
                onClick={() => dispatch(removeItem(item.id))}>
                <Trash2 size={19} />
              </button>
            </article>
          ))}
        </div>
        <aside className={common.summaryPanel}>
          <h2>Ваш заказ</h2>
          <dl className={common.summaryList}>
            <div className={common.summaryRow}><dt>{itemCount(count)}</dt><dd>{formatPrice(total)}</dd></div>
            <div className={common.summaryRow}><dt>Доставка</dt><dd>Бесплатно</dd></div>
          </dl>
          <div className={common.summaryTotal}><span>Итого</span><strong>{formatPrice(total)}</strong></div>
          {ready ? (
            <Link className={common.primaryButton} to="/checkout">Оформить заказ <ArrowRight size={19} /></Link>
          ) : <p className={styles.warning} role="alert">Уменьшите количество или удалите недоступные товары.</p>}
        </aside>
      </section>
    </>
  );
}
