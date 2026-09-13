import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAdminOrders } from '../../store/adminOrdersSlice.js';
import { fetchAdminProducts } from '../../store/adminProductsSlice.js';
import {
    selectAdminOrders,
    selectAdminOrdersStatus,
    selectAdminProducts,
    selectAdminProductsStatus
} from '../../store/selectors.js';
import common from '../../ui/common.module.css';
import styles from './AdminOverviewPage.module.css';

export default function AdminOverviewPage() {
    const dispatch = useDispatch();
    const products = useSelector(selectAdminProducts);
    const orders = useSelector(selectAdminOrders);
    const productsStatus = useSelector(selectAdminProductsStatus);
    const ordersStatus = useSelector(selectAdminOrdersStatus);

    useEffect(() => {
        dispatch(fetchAdminProducts());
        dispatch(fetchAdminOrders());
    }, [dispatch]);

    const activeProducts = products.filter((product) => product.isActive).length;
    const inactiveProducts = products.length - activeProducts;
    const newOrders = orders.filter((order) =>
        ['new', 'pending'].includes(order.status)
    ).length;

    const soldOut = products.filter(product => product.isActive && product.stock === 0).length;
    const processing = orders.filter(order => order.status === 'processing').length;
    const isLoading = productsStatus === 'loading' || ordersStatus === 'loading';

    return (
        <section className={styles.page}>
            <div className={styles.hero}>
                <h1>Обзор магазина</h1>
                {(ordersStatus === 'failed' || productsStatus === 'failed') &&
                    <p role="alert">Часть данных недоступна. Попробуйте обновить сводку.</p>}
                <button
                    className={`${common.primaryButton} ${styles.refreshButton}`}
                    type="button"
                    onClick={() => {
                        dispatch(fetchAdminProducts());
                        dispatch(fetchAdminOrders());
                    }}
                    disabled={isLoading}
                >
                    {isLoading ? 'Обновляем данные…' : 'Обновить данные'}
                </button>
            </div>

            <div className={styles.cards}>
                <article className={styles.card}>
                    <p className={styles.cardLabel}>Товары</p>
                    <strong className={styles.stat}>{products.length}</strong>
                    <p className={styles.cardHint}>Активных: {activeProducts}</p>
                    <p className={styles.cardHint}>Снятых: {inactiveProducts}</p>
                    <Link className={styles.cardLink} to="/admin/products">
                        Перейти к товарам
                    </Link>
                </article>
                <article className={styles.card}>
                    <p className={styles.cardLabel}>Заказы</p>
                    <strong className={styles.stat}>{orders.length}</strong>
                    <p className={styles.cardHint}>Новых: {newOrders}</p>
                    <p className={styles.cardHint}>В работе: {processing}</p>
                    <Link className={styles.cardLink} to="/admin/orders">
                        Перейти к заказам
                    </Link>
                </article>
                <article className={styles.card}>
                    <p className={styles.cardLabel}>Нет в наличии</p>
                    <strong className={styles.stat}>{soldOut}</strong>
                    <p className={styles.cardHint}>Активные позиции с нулевым остатком</p>
                    <Link className={styles.cardLink} to="/admin/products">
                        Обновить остатки
                    </Link>
                </article>
            </div>
        </section>
    );
}
