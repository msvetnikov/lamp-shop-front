import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShoppingCart } from 'lucide-react';
import { addItem } from '../store/cartSlice.js';
import { selectProductById } from '../store/selectors.js';
import { fetchProducts } from '../store/productsSlice.js';
import { temperature, temperatureNames } from '../catalog.js';
import { formatPrice } from '../utils.js';
import ProductImage from '../components/ProductImage.jsx';
import Quantity from '../components/Quantity.jsx';
import FavoriteButton from '../components/FavoriteButton.jsx';
import ProductCard from '../components/ProductCard.jsx';
import common from '../ui/common.module.css';
import styles from './ProductPage.module.css';

function Gallery({ product }) {
  const [packaging, setPackaging] = useState(false);
  return (
    <div>
      <div className={styles.photo}>
        <ProductImage product={product} packaging={packaging} />
        <FavoriteButton product={product} />
      </div>
      {product.preview !== product.imageUrl && (
        <div className={styles.thumbs}>
          {['Лампа', 'Упаковка'].map((name, index) => (
            <button type="button" key={name} onClick={() => setPackaging(Boolean(index))}
              aria-pressed={packaging === Boolean(index)}>
              <ProductImage product={product} packaging={Boolean(index)} alt="" />{name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductPage() {
  const { productId } = useParams();
  const { state } = useLocation();
  const dispatch = useDispatch();
  const product = useSelector(state => selectProductById(state, productId));
  const { items, status } = useSelector(state => state.products);
  const quantity = useSelector(state => state.cart.items.find(item => item.productId === productId)?.quantity);

  if (!product) {
    if (status === 'idle' || status === 'loading') {
      return <section className={common.emptyState} role="status">Загружаем товар…</section>;
    }
    return (
      <section className={common.emptyState}>
        <h1>{status === 'failed' ? 'Не удалось загрузить товар' : 'Товара больше нет в каталоге'}</h1>
        {status === 'failed'
          ? <button className={common.primaryButton} onClick={() => dispatch(fetchProducts())}>Повторить</button>
          : <Link to="/" className={common.primaryButton}>Перейти в каталог</Link>}
      </section>
    );
  }

  const related = items.filter(item => item.id !== productId && item.socket === product.socket && item.stock).slice(0, 4);
  const choices = [
    ['Цоколь', product.socket],
    ['Мощность', product.watts && product.watts.toLocaleString('ru-RU') + ' Вт'],
    ['Цветовая температура', product.kelvin && product.kelvin + ' К'],
    ['Свет', temperatureNames[temperature(product.kelvin)]]
  ];
  const back = state?.back || '/';
  return (
    <>
      <Link to={back} className={common.textLink}>
        <ArrowLeft size={17} />{back.startsWith('/favorites') ? 'В избранное' : 'В каталог'}
      </Link>
      <section className={styles.page}>
        <Gallery key={product.id} product={product} />
        <div className={styles.details}>
          <div className={styles.info}>
            <span>Артикул {product.sku}</span>
            {product.stock > 0
              ? <span className={styles.inStock}><Check size={16} />В наличии · {product.stock} шт.</span>
              : <span>Нет в наличии</span>}
          </div>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <dl className={styles.specs}>
            {choices.filter(([, value]) => value).map(([name, value]) => (
              <div key={name} className={common.summaryRow}>
                <dt>{name}</dt><dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.buy}>
            <strong>{formatPrice(product.price)}</strong>
            {quantity ? (
              <>
                <Quantity product={product} quantity={quantity} />
                <Link to="/cart" className={common.textLink}>В корзину <ArrowRight size={16} /></Link>
              </>
            ) : (
              <button className={common.primaryButton} type="button" disabled={!product.stock}
                onClick={() => dispatch(addItem({ productId: product.id, maxQuantity: product.stock }))}>
                <ShoppingCart size={19} />{product.stock ? 'Добавить в корзину' : 'Нет в наличии'}
              </button>
            )}
          </div>
        </div>
      </section>
      {product.socket && related.length > 0 && (
        <section>
          <h2>Другие лампы с цоколем {product.socket}</h2>
          <div className={styles.related}>
            {related.map(item => <ProductCard key={item.id} product={item} back={back} eager />)}
          </div>
        </section>
      )}
    </>
  );
}
