import { NavLink, Outlet } from 'react-router-dom';
import styles from './Layout.module.css';

export default function Layout({ cartCount }) {
  return (
    <div className={styles.appShell}>
      <header className={styles.siteHeader}>
        <NavLink to="/" className={styles.brand} aria-label="СветМаркет">
          <span className={styles.brandMark}>СМ</span>
          <span>СветМаркет</span>
        </NavLink>
        <nav className={styles.mainNav} aria-label="Основная навигация">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
            }
          >
            Каталог
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `${styles.navLink} ${styles.cartLink} ${isActive ? styles.navLinkActive : ''}`.trim()
            }
          >
            Корзина
            <span className={styles.cartBadge}>{cartCount}</span>
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
            }
          >
            Админ
          </NavLink>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.siteFooter}>
        <span>СветМаркет</span>
        <span>Учебный frontend интернет-магазина на React</span>
      </footer>
    </div>
  );
}
