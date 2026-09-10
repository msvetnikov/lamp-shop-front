import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { createOrder } from '../store/ordersSlice.js';
import {
  selectCartReady,
  selectCartItemsDetailed,
  selectCartTotal,
  selectOrdersError,
  selectOrdersStatus
} from '../store/selectors.js';
import common from '../ui/common.module.css';
import { formatPrice } from '../utils.js';
import styles from './CheckoutPage.module.css';

const initialForm = {
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  deliveryAddress: '',
  payment: 'card'
};

export default function CheckoutPage() {
  const [form, setForm] = useState(initialForm);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const items = useSelector(selectCartItemsDetailed);
  const ready = useSelector(selectCartReady);
  const productsStatus = useSelector(state => state.products.status);
  const total = useSelector(selectCartTotal);
  const orderStatus = useSelector(selectOrdersStatus);
  const orderError = useSelector(selectOrdersError);
  const isSubmitting = orderStatus === 'loading';

  if (!ready && !['idle', 'loading'].includes(productsStatus)) {
    return <Navigate to="/cart" replace />;
  }

  if (!ready) {
    return (
      <section className={common.emptyState}>
        <h1>Загружаем корзину…</h1>
        <p className={common.muted}>Подтягиваем актуальные данные по товарам.</p>
      </section>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await dispatch(createOrder(form)).unwrap();
      navigate('/order-confirmation');
    } catch {
      // Order creation errors are handled via redux state.
    }
  }

  return (
    <section className={styles.page}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <Link to="/cart" className={common.textLink}>
          Назад в корзину
        </Link>
        <p className={common.eyebrow}>Оформление</p>
        <h1>Контактные данные</h1>
        {orderError && <div className={styles.error}>{orderError}</div>}
        <label>
          Имя
          <input
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            minLength="2"
            required
            placeholder="Иван Петров"
          />
        </label>
        <label>
          Телефон
          <input
            name="customerPhone"
            value={form.customerPhone}
            onChange={handleChange}
            required
            placeholder="+7 900 000-00-00"
          />
        </label>
        <label>
          Email
          <input
            name="customerEmail"
            type="email"
            value={form.customerEmail}
            onChange={handleChange}
            placeholder="mail@example.com"
          />
        </label>
        <label>
          Адрес доставки
          <textarea
            name="deliveryAddress"
            value={form.deliveryAddress}
            onChange={handleChange}
            required
            rows="4"
            placeholder="Город, улица, дом, квартира"
          />
        </label>
        <fieldset>
          <legend>Оплата</legend>
          <label className={styles.radioRow}>
            <input
              type="radio"
              name="payment"
              value="card"
              checked={form.payment === 'card'}
              onChange={handleChange}
            />
            Картой при получении
          </label>
          <label className={styles.radioRow}>
            <input
              type="radio"
              name="payment"
              value="cash"
              checked={form.payment === 'cash'}
              onChange={handleChange}
            />
            Наличными курьеру
          </label>
        </fieldset>
        <button className={`${common.primaryButton} ${common.wide}`} type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Отправляем заказ…' : 'Подтвердить заказ'}
        </button>
      </form>
      <aside className={common.summaryPanel}>
        <h2>Состав заказа</h2>
        <ul className={styles.items}>
          {items.map((item) => (
            <li className={styles.itemRow} key={item.id}>
              <span>
                {item.name} x {item.quantity}
              </span>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </li>
          ))}
        </ul>
        <div className={common.summaryTotal}>
          <span>Итого</span>
          <strong>{formatPrice(total)}</strong>
        </div>
      </aside>
    </section>
  );
}
