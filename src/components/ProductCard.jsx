import { Link } from 'react-router-dom';
import { formatPrice } from '../utils.js';

export default function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-link">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
      </Link>
      <div className="product-card-body">
        <div>
          <p className="muted small">{product.category}</p>
          <h3>{product.name}</h3>
          <p>{product.shortDescription}</p>
        </div>
        <div className="product-card-footer">
          <div>
            <strong>{formatPrice(product.price)}</strong>
            <span className="stock">В наличии: {product.stock}</span>
          </div>
          <button className="primary-button" type="button" onClick={() => onAdd(product.id)}>
            В корзину
          </button>
        </div>
      </div>
    </article>
  );
}
