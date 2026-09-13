import { Link, Navigate, useLocation } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectLastOrder } from '../store/selectors.js';
import { formatPrice } from '../utils.js';
import common from '../ui/common.module.css';
import styles from './ConfirmationPage.module.css';

export default function ConfirmationPage() {
  const { state } = useLocation();
  const lastOrder = useSelector(selectLastOrder);
  if (!state?.id) return <Navigate to="/" replace />;
  const order = lastOrder?.id === state.id ? lastOrder : state;
  return (
    <section className={styles.panel}>
      <CircleCheck size={56} strokeWidth={1.6} />
      <h1>Заказ принят</h1>
      <p>Спасибо за покупку! Мы позвоним вам, чтобы уточнить время доставки.</p>
      <dl className={common.summaryList}>
        <div className={common.summaryRow}><dt>Номер</dt><dd>{order.id}</dd></div>
        {order.deliveryAddress && <div className={common.summaryRow}><dt>Адрес</dt><dd>{order.deliveryAddress}</dd></div>}
        <div className={common.summaryRow}>
          <dt>При получении</dt><dd>{order.payment === 'cash' ? 'Наличными' : 'Картой'}</dd>
        </div>
        <div className={common.summaryTotal}><span>К оплате</span><strong>{formatPrice(order.totalAmount)}</strong></div>
      </dl>
      <Link className={common.primaryButton} to="/">Вернуться в каталог</Link>
    </section>
  );
}
