import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchAdminOrders,
    updateAdminOrderStatus
} from '../../store/adminOrdersSlice.js';
import {
    selectAdminOrders,
    selectAdminOrdersError,
    selectAdminOrdersStatus,
    selectAdminOrdersUpdateError,
    selectAdminOrdersUpdateStatus
} from '../../store/selectors.js';
import common from '../../ui/common.module.css';
import { formatDateTime, formatPrice } from '../../utils.js';
import styles from './AdminOrdersPage.module.css';

const STATUS_OPTIONS = [
    { value: 'new', label: 'Новый' },
    { value: 'processing', label: 'В работе' },
    { value: 'delivery', label: 'Доставка' },
    { value: 'completed', label: 'Завершен' },
    { value: 'cancelled', label: 'Отменен' }
];

export default function AdminOrdersPage() {
    const dispatch = useDispatch();
    const orders = useSelector(selectAdminOrders);
    const status = useSelector(selectAdminOrdersStatus);
    const error = useSelector(selectAdminOrdersError);
    const updateStatus = useSelector(selectAdminOrdersUpdateStatus);
    const updateError = useSelector(selectAdminOrdersUpdateError);
    const [draftStatuses, setDraftStatuses] = useState({});
    const [savingId, setSavingId] = useState(null);

    useEffect(() => {
        dispatch(fetchAdminOrders());
    }, [dispatch]);

    function handleStatusChange(orderId, value) {
        setDraftStatuses((current) => ({ ...current, [orderId]: value }));
    }

    function getCurrentStatus(order) {
        return draftStatuses[order.id] ?? order.status ?? 'new';
    }

    async function handleSaveStatus(order) {
        const nextStatus = getCurrentStatus(order);
        if (nextStatus === order.status) return;

        try {
            setSavingId(order.id);
            await dispatch(updateAdminOrderStatus({ orderId: order.id, status: nextStatus })).unwrap();
            setDraftStatuses(current => ({ ...current, [order.id]: undefined }));
        } catch {
            // Errors handled in redux.
        } finally {
            setSavingId(null);
        }
    }

    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <div>
                    <p className={common.eyebrow}>Заказы</p>
                    <h1>Контроль статусов</h1>
                    <p className={common.lead}>После отмены заказа товары вернутся на склад.</p>
                </div>
                <button
                    className={styles.secondaryButton}
                    type="button"
                    onClick={() => { setDraftStatuses({}); dispatch(fetchAdminOrders()); }}
                    disabled={status === 'loading'}
                >
                    {status === 'loading' ? 'Обновляем…' : 'Обновить'}
                </button>
            </header>

            {error && <div className={styles.error}>{error}</div>}
            {updateError && <div className={styles.error}>{updateError}</div>}

            <div className={styles.list}>
                {orders.map((order) => (
                    <article className={styles.card} key={order.id}>
                        <div className={styles.cardHeader}>
                            <div className={styles.meta}>
                                <span className={styles.orderId}>Заказ #{order.id}</span>
                                <span className={styles.date}>{formatDateTime(order.createdAt)}</span>
                                <span className={styles.customer}>{order.customerName}</span>
                            </div>
                            <div className={styles.statusControls}>
                                <select
                                    aria-label="Статус заказа"
                                    disabled={['completed', 'cancelled'].includes(order.status) || updateStatus === 'loading'}
                                    value={getCurrentStatus(order)}
                                    onChange={(event) => handleStatusChange(order.id, event.target.value)}
                                >
                                    {STATUS_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                    {order.status &&
                                        !STATUS_OPTIONS.find((option) => option.value === order.status) && (
                                            <option value={order.status}>{order.status}</option>
                                        )}
                                </select>
                                <button
                                    className={styles.secondaryButton}
                                    type="button"
                                    onClick={() => handleSaveStatus(order)}
                                    disabled={getCurrentStatus(order) === order.status || updateStatus === 'loading'}
                                >
                                    {savingId === order.id ? 'Сохраняем…' : 'Сохранить'}
                                </button>
                            </div>
                        </div>
                        <div className={styles.details}>
                            <div>
                                <p className={styles.label}>Контакты</p>
                                <p>{order.customerPhone}</p>
                                <p>{order.customerEmail || 'Email не указан'}</p>
                            </div>
                            <div>
                                <p className={styles.label}>Доставка</p>
                                <p>{order.deliveryAddress || 'Самовывоз'}</p>
                            </div>
                            <div>
                                <p className={styles.label}>Сумма</p>
                                <strong>{formatPrice(order.totalAmount)}</strong>
                                <p>{order.payment === 'cash' ? 'Наличными' : 'Картой'} при получении</p>
                            </div>
                        </div>
                        <div className={styles.items}>
                            {order.items.map((item) => (
                                <div key={item.id} className={styles.itemRow}>
                                    <span>{item.productName}</span>
                                    <span>
                                        {item.quantity} x {formatPrice(item.unitPrice)}
                                    </span>
                                    <strong>{formatPrice(item.lineTotal)}</strong>
                                </div>
                            ))}
                            {order.items.length === 0 && (
                                <div className={styles.emptyState}>Состав заказа не передан сервисом.</div>
                            )}
                        </div>
                    </article>
                ))}
                {status === 'succeeded' && orders.length === 0 && (
                    <div className={styles.emptyState}>Пока нет оформленных заказов.</div>
                )}
            </div>
        </section>
    );
}
