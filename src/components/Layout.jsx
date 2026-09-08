import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, Search, ShoppingCart, X } from 'lucide-react';
import { fetchProducts } from '../store/productsSlice.js';
import styles from './Layout.module.css';

function SearchBox() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState('');
  const browsing = pathname === '/' || pathname === '/favorites';
  const value = browsing ? params.get('q') || '' : draft;

  function change(text) {
    if (!browsing) return setDraft(text);
    const next = new URLSearchParams(params);
    if (text) next.set('q', text);
    else next.delete('q');
    setParams(next, { replace: true });
  }

  return (
    <form className={styles.search} role="search" onSubmit={event => {
      event.preventDefault();
      if (browsing) document.getElementById('catalog')?.scrollIntoView();
      else {
        navigate('/?q=' + encodeURIComponent(value.trim()));
        setDraft('');
      }
    }}>
      <button type="submit" aria-label="Найти"><Search size={20} /></button>
      <input value={value} onChange={event => change(event.target.value)} aria-label="Поиск ламп"
        placeholder="Поиск по названию, цоколю или артикулу" />
      {value && <button type="button" aria-label="Очистить поиск" onClick={() => change('')}><X size={19} /></button>}
    </form>
  );
}

export default function Layout({ cartCount }) {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const favorites = useSelector(state => state.favorites.length);

  useEffect(() => { dispatch(fetchProducts()); }, [dispatch]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link to="/" className={styles.brand} aria-label="СветМаркет — главная">
            <img src="/mark.svg" width="42" height="42" alt="" />СветМаркет
          </Link>
          <SearchBox />
          <nav className={styles.nav} aria-label="Меню магазина">
            <NavLink to="/favorites" aria-label={'Избранное, ' + favorites}>
              <Heart /><span>Избранное</span>{favorites > 0 && <b>{favorites}</b>}
            </NavLink>
            <NavLink to="/cart" aria-label={'Корзина, ' + cartCount}>
              <ShoppingCart /><span>Корзина</span><b>{cartCount}</b>
            </NavLink>
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <Link to="/" className={styles.brand}><img src="/mark.svg" width="29" height="29" alt="" />СветМаркет</Link>
        <Link to="/">Каталог ламп</Link>
        <Link to="/admin">Вход для сотрудников</Link>
      </footer>
    </div>
  );
}
