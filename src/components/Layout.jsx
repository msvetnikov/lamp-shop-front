import { NavLink, Outlet } from 'react-router-dom';

export default function Layout({ cartCount }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink to="/" className="brand" aria-label="СветМаркет">
          <span className="brand-mark">СМ</span>
          <span>СветМаркет</span>
        </NavLink>
        <nav className="main-nav" aria-label="Основная навигация">
          <NavLink to="/" end>
            Каталог
          </NavLink>
          <NavLink to="/cart" className="cart-link">
            Корзина
            <span className="cart-badge">{cartCount}</span>
          </NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>СветМаркет</span>
        <span>Учебный frontend интернет-магазина на React</span>
      </footer>
    </div>
  );
}
