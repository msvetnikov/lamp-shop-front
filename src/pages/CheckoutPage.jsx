import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Banknote, CreditCard } from 'lucide-react';
import { clearOrderError, createOrder } from '../store/ordersSlice.js';
import {
  selectCartReady, selectCartItemsDetailed, selectCartTotal, selectOrdersError, selectOrdersStatus
} from '../store/selectors.js';
import { formatPrice } from '../utils.js';
import common from '../ui/common.module.css';
import styles from './CheckoutPage.module.css';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItemsDetailed);
  const ready = useSelector(selectCartReady);
  const total = useSelector(selectCartTotal);
  const status = useSelector(selectOrdersStatus);
  const lastOrder = useSelector(state => state.orders.lastOrder);
  const [submitted, setSubmitted] = useState(false);
  const error = useSelector(selectOrdersError);
  const productsStatus = useSelector(state => state.products.status);
  const busy = status === 'loading';
  const [message, setMessage] = useState('');

  useEffect(() => { dispatch(clearOrderError()); }, [dispatch]);

  function submit(event) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const digits = form.customerPhone.replace(/\D/g, '');
    if (form.customerName.trim().length < 2) return setMessage('Укажите имя получателя.');
    if (digits.length < 7 || digits.length > 15 || /[^\d ()+-]/.test(form.customerPhone)) {
      return setMessage('Проверьте номер телефона. В нём должно быть от 7 до 15 цифр.');
    }
    if (!form.deliveryAddress.trim()) return setMessage('Укажите адрес доставки.');
    setMessage('');
    setSubmitted(true);
    dispatch(createOrder(form));
  }

  if (submitted && status === 'succeeded') {
    const { id, payment, totalAmount } = lastOrder;
    return <Navigate to="/order-confirmation" replace state={{ id, payment, totalAmount }} />;
  }

  if (!ready && !error && !busy && !['loading', 'idle'].includes(productsStatus)) {
    return <Navigate to="/cart" replace />;
  }

  if (!items.length || productsStatus === 'idle' || (productsStatus === 'loading' && !error)) {
    return <div className={common.emptyState} role="status">{busy ? 'Оформляем заказ…' : 'Проверяем корзину…'}</div>;
  }

  return (
    <>
      <Link to="/cart" className={common.textLink}><ArrowLeft size={17} /> Назад в корзину</Link>
      <h1 className={styles.title}>Оформление заказа</h1>
      <form className={styles.page} onSubmit={submit}>
        <div className={styles.form}>
          <h2>Получатель</h2>
          <div className={styles.pair}>
            <label>Имя
              <input name="customerName" autoComplete="name" minLength={2} maxLength={200} required placeholder="Иван Петров" />
            </label>
            <label>Телефон
              <input name="customerPhone" type="tel" autoComplete="tel" maxLength={50} required placeholder="+7 900 000-00-00" />
            </label>
          </div>
          <label>Электронная почта
            <input name="customerEmail" type="email" autoComplete="email" maxLength={200} placeholder="Необязательно" />
          </label>
          <label>Адрес доставки
            <textarea name="deliveryAddress" required rows={3} maxLength={1000} autoComplete="street-address"
              placeholder="Город, улица, дом, квартира" />
          </label>
          <h2>Оплата при получении</h2>
          <div className={styles.pair}>
            <label className={styles.choice}>
              <input type="radio" name="payment" value="card" defaultChecked /><CreditCard size={20} /> Картой
            </label>
            <label className={styles.choice}>
              <input type="radio" name="payment" value="cash" /><Banknote size={20} /> Наличными
            </label>
          </div>
        </div>
        <aside className={common.summaryPanel}>
          <h2>Ваш заказ</h2>
          {items.map(item => (
            <div className={styles.line} key={item.id}>
              <span>{item.name} × {item.quantity}</span>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}
          <div className={styles.line}><span>Доставка</span><strong>Бесплатно</strong></div>
          <div className={common.summaryTotal}><span>Итого</span><strong>{formatPrice(total)}</strong></div>
          {(message || error) && <div className={styles.error} role="alert">{message || error}</div>}
          {!ready && !busy && productsStatus !== 'loading' ? (
            <Link to="/cart" className={common.primaryButton}>Проверить корзину</Link>
          ) : (
            <button type="submit" className={common.primaryButton} disabled={busy || !ready}>
              {busy ? 'Отправляем заказ…' : 'Подтвердить заказ'}
            </button>
          )}
        </aside>
      </form>
    </>
  );
}
