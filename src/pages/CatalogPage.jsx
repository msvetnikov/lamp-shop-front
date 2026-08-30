import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductCard.jsx';
import { addItem, decreaseQuantity, increaseQuantity } from '../store/cartSlice.js';
import {
  selectCartItems,
  selectProducts,
  selectProductsError,
  selectProductsStatus
} from '../store/selectors.js';
import common from '../ui/common.module.css';
import styles from './CatalogPage.module.css';

export default function CatalogPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все');
  const [sort, setSort] = useState('newest');
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const cartItems = useSelector(selectCartItems);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);

  const categories = useMemo(
    () => ['Все', ...new Set(products.map((product) => product.category))],
    [products]
  );

  const cartMap = useMemo(
    () => new Map(cartItems.map((item) => [item.productId, item.quantity])),
    [cartItems]
  );

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = category === 'Все' || product.category === category;
      const matchesQuery =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [category, query, sort, products]);

  const handleAddToCart = (product) => {
    dispatch(addItem({ productId: product.id, maxQuantity: product.stock }));
  };

  const handleIncrease = (product) => {
    dispatch(increaseQuantity({ productId: product.id, maxQuantity: product.stock }));
  };

  const handleDecrease = (productId) => {
    dispatch(decreaseQuantity(productId));
  };

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={`${common.eyebrow} ${styles.heroEyebrow}`}>
            Интернет-магазин лампочек
          </p>
          <h1>Лампочки для дома, учебы и работы</h1>
          <p>
            Каталог подключен к микросервису товаров — можно искать, фильтровать и сразу
            добавлять позиции в корзину.
          </p>
        </div>
      </section>

      <section className={styles.toolbar} aria-label="Фильтры каталога">
        <label>
          Поиск
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Название, SKU или описание"
          />
        </label>
        <label>
          Серия
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Сортировка
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Сначала новые</option>
            <option value="price-asc">Сначала дешевле</option>
            <option value="price-desc">Сначала дороже</option>
          </select>
        </label>
      </section>

      {status === 'loading' && (
        <div className={styles.statePanel}>Загружаем каталог из микросервиса товаров…</div>
      )}

      {status === 'failed' && (
        <div className={styles.statePanel}>Не удалось загрузить товары: {error}</div>
      )}

      <section className={styles.grid} aria-label="Каталог товаров">
        {visibleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantityInCart={cartMap.get(product.id) ?? 0}
            onAdd={handleAddToCart}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
          />
        ))}
      </section>

      {status === 'succeeded' && visibleProducts.length === 0 && (
        <section className={common.emptyState}>
          <h2>Ничего не найдено</h2>
          <p>Попробуйте изменить запрос или выбрать другой тип лампочки.</p>
        </section>
      )}
    </>
  );
}
