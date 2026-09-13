import { Link, NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice.js';
import { selectAuthProfile } from '../store/selectors.js';
import styles from './AdminLayout.module.css';

export default function AdminLayout() {
    const dispatch = useDispatch();
    const profile = useSelector(selectAuthProfile);
    const displayName = profile?.name ?? profile?.username ?? 'Администратор';

    return (
        <div className={styles.shell}>
            <header className={styles.header}>
                <Link to="/" className={styles.brandGroup} title="Перейти в магазин">
                    <img src="/mark.svg" width="38" alt="" />
                    <div>
                        <div className={styles.brandTitle}>СветМаркет</div>
                        <div className={styles.brandSubtitle}>Панель управления</div>
                    </div>
                </Link>
                <nav className={styles.nav} aria-label="Навигация администратора">
                    <NavLink
                        to="/admin"
                        end
                        className={({ isActive }) =>
                            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
                        }
                    >
                        Обзор
                    </NavLink>
                    <NavLink
                        to="/admin/products"
                        className={({ isActive }) =>
                            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
                        }
                    >
                        Товары
                    </NavLink>
                    <NavLink
                        to="/admin/orders"
                        className={({ isActive }) =>
                            `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
                        }
                    >
                        Заказы
                    </NavLink>
                </nav>
                <div className={styles.profile}>
                    <div>
                        <div className={styles.profileLabel}>Вход выполнен</div>
                        <div className={styles.profileName}>{displayName}</div>
                    </div>
                    <button
                        className={styles.logoutButton}
                        type="button"
                        onClick={() => dispatch(logout())}
                    >
                        Выйти
                    </button>
                </div>
            </header>
            <main className={styles.main}>
                <Outlet />
            </main>
        </div>
    );
}
