import { Link, Navigate, useParams } from 'react-router-dom';
import { getProductById } from '../data/products.js';
import { formatPrice } from '../utils.js';

export default function ProductPage({ onAddToCart }) {
  const { productId } = useParams();
  const product = getProductById(productId);

  if (!product) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="product-page">
      <div className="product-gallery">
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div className="product-details">
        <Link to="/" className="text-link">
          Назад в каталог
        </Link>
        <p className="eyebrow">{product.category}</p>
        <h1>{product.name}</h1>
        <p className="lead">{product.description}</p>
        <div className="product-meta">
          <span>Артикул: {product.sku}</span>
          <span>Рейтинг: {product.rating}</span>
          <span>В наличии: {product.stock}</span>
        </div>
        <div className="buy-panel">
          <strong>{formatPrice(product.price)}</strong>
          <button className="primary-button" type="button" onClick={() => onAddToCart(product.id)}>
            Добавить в корзину
          </button>
        </div>
        <div className="specs">
          <h2>Характеристики</h2>
          <ul>
            {product.specs.map((spec) => (
              <li key={spec}>{spec}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
