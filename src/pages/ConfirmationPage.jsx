import { Link, Navigate, useLocation } from 'react-router-dom';
import { formatPrice } from '../utils.js';

export default function ConfirmationPage() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="confirmation-page">
      <div className="confirmation-panel">
        <p className="eyebrow">Заказ создан</p>
        <h1>Спасибо, {order.customerName}</h1>
        <p>
          Номер заказа: <strong>{order.id}</strong>. Мы свяжемся с вами по телефону{' '}
          <strong>{order.customerPhone}</strong> для подтверждения доставки.
        </p>
        <dl>
          <div>
            <dt>Статус</dt>
            <dd>NEW</dd>
          </div>
          <div>
            <dt>Сумма</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
          <div>
            <dt>Адрес</dt>
            <dd>{order.deliveryAddress}</dd>
          </div>
        </dl>
        <Link className="primary-button as-link" to="/">
          Вернуться в каталог
        </Link>
      </div>
    </section>
  );
}
