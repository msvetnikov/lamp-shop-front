import { Link } from 'react-router-dom';
import { calculateCartTotal, formatPrice } from '../utils.js';

export default function CartPage({ items, onDecrease, onIncrease, onRemove }) {
  const total = calculateCartTotal(items);

  if (items.length === 0) {
    return (
      <section className="empty-state">
        <h1>Корзина пуста</h1>
        <p>Добавьте товары из каталога, чтобы перейти к оформлению заказа.</p>
        <Link className="primary-button as-link" to="/">
          Перейти в каталог
        </Link>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div>
        <p className="eyebrow">Корзина</p>
        <h1>Ваш заказ</h1>
        <div className="cart-list">
          {items.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.imageUrl} alt={item.name} />
              <div className="cart-item-info">
                <h2>{item.name}</h2>
                <p>{item.shortDescription}</p>
                <button className="link-button" type="button" onClick={() => onRemove(item.id)}>
                  Удалить
                </button>
              </div>
              <div className="quantity-control" aria-label={`Количество ${item.name}`}>
                <button type="button" onClick={() => onDecrease(item.id)} aria-label="Уменьшить">
                  -
                </button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => onIncrease(item.id)} aria-label="Увеличить">
                  +
                </button>
              </div>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </article>
          ))}
        </div>
      </div>
      <aside className="summary-panel">
        <h2>Итого</h2>
        <dl>
          <div>
            <dt>Товары</dt>
            <dd>{items.reduce((sum, item) => sum + item.quantity, 0)}</dd>
          </div>
          <div>
            <dt>Стоимость</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
          <div>
            <dt>Доставка</dt>
            <dd>Бесплатно</dd>
          </div>
        </dl>
        <Link className="primary-button as-link wide" to="/checkout">
          Оформить заказ
        </Link>
      </aside>
    </section>
  );
}
