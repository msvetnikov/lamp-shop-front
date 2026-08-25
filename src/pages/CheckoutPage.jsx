import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { calculateCartTotal, formatPrice } from '../utils.js';

const initialForm = {
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  deliveryAddress: '',
  payment: 'card'
};

export default function CheckoutPage({ items, onSubmitOrder }) {
  const [form, setForm] = useState(initialForm);
  const navigate = useNavigate();
  const total = calculateCartTotal(items);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const order = onSubmitOrder(form);
    navigate('/order-confirmation', { state: { order } });
  }

  return (
    <section className="checkout-page">
      <form className="checkout-form" onSubmit={handleSubmit}>
        <Link to="/cart" className="text-link">
          Назад в корзину
        </Link>
        <p className="eyebrow">Оформление</p>
        <h1>Контактные данные</h1>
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
          <label className="radio-row">
            <input
              type="radio"
              name="payment"
              value="card"
              checked={form.payment === 'card'}
              onChange={handleChange}
            />
            Картой при получении
          </label>
          <label className="radio-row">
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
        <button className="primary-button wide" type="submit">
          Подтвердить заказ
        </button>
      </form>
      <aside className="summary-panel">
        <h2>Состав заказа</h2>
        <ul className="checkout-items">
          {items.map((item) => (
            <li key={item.id}>
              <span>
                {item.name} x {item.quantity}
              </span>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </li>
          ))}
        </ul>
        <div className="summary-total">
          <span>Итого</span>
          <strong>{formatPrice(total)}</strong>
        </div>
      </aside>
    </section>
  );
}
