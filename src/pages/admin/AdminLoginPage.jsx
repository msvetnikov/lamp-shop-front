import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../../store/authSlice.js';
import {
    selectAuthError,
    selectAuthStatus,
    selectIsAuthenticated
} from '../../store/selectors.js';
import common from '../../ui/common.module.css';
import styles from './AdminLoginPage.module.css';

const initialForm = {
    username: '',
    password: ''
};

export default function AdminLoginPage() {
    const [form, setForm] = useState(initialForm);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const status = useSelector(selectAuthStatus);
    const error = useSelector(selectAuthError);
    const isAuthenticated = useSelector(selectIsAuthenticated);

    const from = location.state?.from?.pathname ?? '/admin';
    const isSubmitting = status === 'loading';

    useEffect(() => {
        if (isAuthenticated) {
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, navigate, from]);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        try {
            await dispatch(login({ username: form.username, password: form.password })).unwrap();
            navigate(from, { replace: true });
        } catch {
            // Errors are handled via redux state.
        }
    }

    return (
        <section className={styles.page}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <p className={common.eyebrow}>Администрирование</p>
                    <h1>Вход в панель</h1>
                    <p className={common.lead}>Доступ только для сотрудников магазина.</p>
                </div>
                {error && <div className={styles.error}>{error}</div>}
                <form className={styles.form} onSubmit={handleSubmit}>
                    <label>
                        Логин
                        <input
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            required
                            placeholder="admin"
                            autoComplete="username"
                        />
                    </label>
                    <label>
                        Пароль
                        <input
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            placeholder="••••••••"
                            autoComplete="current-password"
                        />
                    </label>
                    <button className={common.primaryButton} type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Проверяем доступ…' : 'Войти'}
                    </button>
                </form>
                <div className={styles.helper}>
                    <span>Нет доступа?</span>
                    <p>Обратитесь к администратору сервиса, чтобы получить учетные данные.</p>
                </div>
                <Link className={common.textLink} to="/">
                    Вернуться в магазин
                </Link>
            </div>
        </section>
    );
}
