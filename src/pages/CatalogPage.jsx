import { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { categories, products } from '../data/products.js';

export default function CatalogPage({ onAddToCart }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все');
  const [sort, setSort] = useState('popular');

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = category === 'Все' || product.category === category;
      const matchesQuery =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        product.room.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return b.rating - a.rating;
    });
  }, [category, query, sort]);

  return (
    <>
      <section className="catalog-hero">
        <div className="catalog-hero-content">
          <p className="eyebrow">Интернет-магазин лампочек</p>
          <h1>Лампочки для дома, учебы и работы</h1>
          <p>
            Подберите лампочку по цоколю, назначению и цене. Каталог работает на mock-данных,
            поэтому весь пользовательский путь доступен без backend.
          </p>
        </div>
      </section>

      <section className="toolbar" aria-label="Фильтры каталога">
        <label>
          Поиск
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Название, цоколь, комната или описание"
          />
        </label>
        <label>
          Тип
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
            <option value="popular">По рейтингу</option>
            <option value="price-asc">Сначала дешевле</option>
            <option value="price-desc">Сначала дороже</option>
          </select>
        </label>
      </section>

      <section className="catalog-grid" aria-label="Каталог товаров">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={onAddToCart} />
        ))}
      </section>

      {visibleProducts.length === 0 && (
        <section className="empty-state">
          <h2>Ничего не найдено</h2>
          <p>Попробуйте изменить запрос или выбрать другой тип лампочки.</p>
        </section>
      )}
    </>
  );
}
