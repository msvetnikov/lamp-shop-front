import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, ArrowUpDown, ChevronDown, Heart, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { availableSockets, filterProducts, itemCount, temperatureNames } from '../catalog.js';
import { fetchProducts } from '../store/productsSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import FilterDialog from '../components/FilterDialog.jsx';
import common from '../ui/common.module.css';
import styles from './CatalogPage.module.css';

export default function CatalogPage({ favorites = false }) {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const { pathname, search } = useLocation();
  const filters = Object.fromEntries(params);
  const dispatch = useDispatch();
  const { status, items } = useSelector(state => state.products);
  const saved = useSelector(state => state.favorites);
  const products = favorites ? items.filter(product => saved.includes(product.id)) : items;
  const visible = filterProducts(products, filters);
  const loading = status === 'loading' || status === 'idle';
  const emptyFavorites = favorites && !products.length;
  const active = {
    light: temperatureNames[filters.light],
    watts: filters.watts && filters.watts.replace('.', ',') + ' Вт',
    min: filters.min && 'От ' + filters.min + ' ₽',
    max: filters.max && 'До ' + filters.max + ' ₽',
    stock: filters.stock && 'В наличии'
  };

  function update(values) {
    setParams(Object.fromEntries(Object.entries(values).filter(([, value]) => value)));
  }

  function apply(values) {
    update(values);
    setOpen(false);
    document.getElementById('catalog').scrollIntoView();
  }

  return (
    <>
      {!favorites && !filters.q && (
        <section className={styles.hero}>
          <h1>Свет для дома</h1>
          <p>Подберите лампу по цоколю, мощности<br /> и оттенку света</p>
          <button type="button" disabled={!products.length} onClick={() => setOpen(true)}>
            Подобрать лампу <ArrowRight size={19} />
          </button>
        </section>
      )}

      <section id="catalog" className={styles.catalog} aria-label={favorites ? 'Избранное' : 'Каталог ламп'}>
        <div className={styles.heading}>
          <div className={styles.title}>
            {favorites || filters.q ? <h1>{favorites ? 'Избранное' : 'Результаты поиска'}</h1> : <h2>Каталог ламп</h2>}
            {status === 'succeeded' && <span aria-live="polite">{itemCount(visible.length)}</span>}
          </div>
          {products.length > 0 && (
            <div className={styles.sort}>
              <ArrowUpDown size={17} />
              <select aria-label="Сортировка" value={filters.sort || ''}
                onChange={event => update({ ...filters, sort: event.target.value })}>
                <option value="">Сначала новые</option>
                <option value="asc">Сначала дешевле</option>
                <option value="desc">Сначала дороже</option>
                <option value="power">По мощности</option>
              </select>
              <ChevronDown size={16} />
            </div>
          )}
        </div>

        {products.length > 0 && (
          <div className={styles.tools}>
            <div className={styles.sockets} role="group" aria-label="Цоколь">
              {['', ...availableSockets(products)].map(socket => (
                <button type="button" key={socket} aria-pressed={(filters.socket || '') === socket}
                  onClick={() => update({ ...filters, socket })}>
                  {socket || 'Все лампы'}
                </button>
              ))}
            </div>
            <button type="button" className={styles.filters} onClick={() => setOpen(true)}>
              <SlidersHorizontal size={17} /> Фильтры
            </button>
          </div>
        )}

        {Object.values(active).some(Boolean) && (
          <div className={styles.active}>
            {Object.entries(active).map(([key, label]) => label && (
              <button type="button" key={key} onClick={() => update({ ...filters, [key]: '' })}>
                {label}<X size={15} />
              </button>
            ))}
            <button className={common.linkButton} onClick={() => update({ q: filters.q, sort: filters.sort })}>
              Сбросить фильтры
            </button>
          </div>
        )}

        {status === 'failed' ? (
          <section className={common.emptyState} role="alert">
            <h2>Не удалось загрузить каталог</h2>
            <p>Проверьте соединение и попробуйте ещё раз.</p>
            <button className={common.primaryButton} onClick={() => dispatch(fetchProducts())}>Повторить</button>
          </section>
        ) : loading && !items.length ? (
          <div className={styles.grid} aria-label="Загружаем лампы" aria-busy="true">
            {[1, 2, 3, 4].map(i => <div key={i} className={styles.skeleton} />)}
          </div>
        ) : visible.length ? (
          <div className={styles.grid}>
            {visible.map((product, index) => (
              <ProductCard key={product.id} product={product} eager={index < 4} back={pathname + search} />
            ))}
          </div>
        ) : (
          <section className={common.emptyState}>
            {emptyFavorites ? <Heart size={38} /> : <SearchX size={38} />}
            <h2>{emptyFavorites ? 'В избранном пока пусто' : 'Ничего не найдено'}</h2>
            <p>{emptyFavorites ? 'Нажмите на сердце в карточке, чтобы сохранить лампу.' : 'Попробуйте другой запрос или измените фильтры.'}</p>
            {emptyFavorites ? <Link className={common.primaryButton} to="/">Перейти в каталог</Link> :
              <button className={common.primaryButton} onClick={() => update({})}>Сбросить поиск и фильтры</button>}
          </section>
        )}
      </section>
      {open && <FilterDialog products={products} filters={filters} onApply={apply} onClose={() => setOpen(false)} />}
    </>
  );
}
