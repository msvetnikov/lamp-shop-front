import { useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import { selectLastOrder } from '../store/selectors.js';
import common from '../ui/common.module.css';
import { formatPrice } from '../utils.js';
import styles from './ConfirmationPage.module.css';

export default function ConfirmationPage() {
  const order = useSelector(selectLastOrder);

  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className={styles.page}>
      <div className={styles.panel}>
        <p className={common.eyebrow}>Заказ создан</p>
        <h1>Спасибо, {order.customerName}</h1>
        <p>
          Номер заказа: <strong>{order.id}</strong>. Мы свяжемся с вами по телефону{' '}
          <strong>{order.customerPhone}</strong> для подтверждения доставки.
        </p>
        <dl className={common.summaryList}>
          <div className={common.summaryRow}>
            <dt>Статус</dt>
            <dd>{order.status}</dd>
          </div>
          <div className={common.summaryRow}>
            <dt>Сумма</dt>
            <dd>{formatPrice(order.totalAmount)}</dd>
          </div>
          <div className={common.summaryRow}>
            <dt>Адрес</dt>
            <dd>{order.deliveryAddress || '—'}</dd>
          </div>
        </dl>
        <Link className={`${common.primaryButton} ${common.asLink}`} to="/">
          Вернуться в каталог
        </Link>
      </div>
    </section>
  );
}
