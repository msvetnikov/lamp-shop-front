import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    createAdminProduct,
    deleteAdminProduct,
    fetchAdminProducts,
    updateAdminProduct
} from '../../store/adminProductsSlice.js';
import {
    selectAdminProducts,
    selectAdminProductsError,
    selectAdminProductsMutationError,
    selectAdminProductsMutationStatus,
    selectAdminProductsStatus
} from '../../store/selectors.js';
import common from '../../ui/common.module.css';
import { formatPrice } from '../../utils.js';
import styles from './AdminProductsPage.module.css';

const emptyDraft = {
    name: '',
    sku: '',
    description: '',
    price: '',
    stock: '',
    imageUrl: '',
    isActive: true
};

export default function AdminProductsPage() {
    const dispatch = useDispatch();
    const products = useSelector(selectAdminProducts);
    const status = useSelector(selectAdminProductsStatus);
    const error = useSelector(selectAdminProductsError);
    const mutationStatus = useSelector(selectAdminProductsMutationStatus);
    const mutationError = useSelector(selectAdminProductsMutationError);
    const [draft, setDraft] = useState(emptyDraft);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (status === 'idle') {
            dispatch(fetchAdminProducts());
        }
    }, [dispatch, status]);

    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        setDraft((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    function handleEdit(product) {
        setEditingId(product.id);
        setDraft({
            name: product.name ?? '',
            sku: product.sku ?? '',
            description: product.description ?? '',
            price: product.price ?? '',
            stock: product.stock ?? '',
            imageUrl: product.imageUrl ?? '',
            isActive: Boolean(product.isActive)
        });
    }

    function handleCancel() {
        setEditingId(null);
        setDraft(emptyDraft);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            if (editingId) {
                await dispatch(updateAdminProduct({ id: editingId, updates: draft })).unwrap();
            } else {
                await dispatch(createAdminProduct(draft)).unwrap();
            }
            handleCancel();
        } catch {
            // Errors handled in redux.
        }
    }

    async function handleDelete(productId) {
        if (!window.confirm('Удалить товар?')) return;
        try {
            await dispatch(deleteAdminProduct(productId)).unwrap();
        } catch {
            // Errors handled in redux.
        }
    }

    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <div>
                    <p className={common.eyebrow}>Товары</p>
                    <h1>Каталог и наличие</h1>
                    <p className={common.lead}>Добавляйте новинки, обновляйте цены и остатки.</p>
                </div>
                <div className={styles.actions}>
                    <button
                        className={styles.secondaryButton}
                        type="button"
                        onClick={() => dispatch(fetchAdminProducts())}
                        disabled={status === 'loading'}
                    >
                        {status === 'loading' ? 'Обновляем…' : 'Обновить'}
                    </button>
                    {editingId && (
                        <button className={styles.secondaryButton} type="button" onClick={handleCancel}>
                            Сбросить форму
                        </button>
                    )}
                </div>
            </header>

            {error && <div className={styles.error}>{error}</div>}

            <div className={styles.grid}>
                <div className={styles.list}>
                    <div className={`${styles.row} ${styles.rowHeader}`}>
                        <span>Товар</span>
                        <span>SKU</span>
                        <span>Цена</span>
                        <span>Остаток</span>
                        <span>Статус</span>
                        <span>Действия</span>
                    </div>
                    {products.map((product) => (
                        <div className={styles.row} key={product.id}>
                            <div>
                                <strong>{product.name}</strong>
                                <div className={styles.muted}>{product.shortDescription}</div>
                            </div>
                            <span className={styles.mono}>{product.sku}</span>
                            <span>{formatPrice(product.price)}</span>
                            <span>{product.stock} шт.</span>
                            <span
                                className={`${styles.statusTag} ${product.isActive ? styles.statusActive : styles.statusInactive
                                    }`}
                            >
                                {product.isActive ? 'Активен' : 'Снят'}
                            </span>
                            <div className={styles.rowActions}>
                                <button
                                    className={styles.linkButton}
                                    type="button"
                                    onClick={() => handleEdit(product)}
                                >
                                    Редактировать
                                </button>
                                <button
                                    className={styles.linkButton}
                                    type="button"
                                    onClick={() => handleDelete(product.id)}
                                >
                                    Удалить
                                </button>
                            </div>
                        </div>
                    ))}
                    {status === 'succeeded' && products.length === 0 && (
                        <div className={styles.emptyState}>Список пуст. Создайте первый товар.</div>
                    )}
                </div>

                <form className={styles.form} onSubmit={handleSubmit}>
                    <p className={common.eyebrow}>{editingId ? 'Редактирование' : 'Новый товар'}</p>
                    <h2>{editingId ? 'Обновить карточку' : 'Добавить позицию'}</h2>
                    {mutationError && <div className={styles.error}>{mutationError}</div>}
                    <label>
                        Название
                        <input name="name" value={draft.name} onChange={handleChange} required />
                    </label>
                    <label>
                        SKU
                        <input name="sku" value={draft.sku} onChange={handleChange} required />
                    </label>
                    <label>
                        Описание
                        <textarea
                            name="description"
                            value={draft.description}
                            onChange={handleChange}
                            rows="4"
                        />
                    </label>
                    <div className={styles.inlineRow}>
                        <label>
                            Цена
                            <input
                                name="price"
                                type="number"
                                min="0"
                                step="1"
                                value={draft.price}
                                onChange={handleChange}
                                required
                            />
                        </label>
                        <label>
                            Остаток
                            <input
                                name="stock"
                                type="number"
                                min="0"
                                step="1"
                                value={draft.stock}
                                onChange={handleChange}
                                required
                            />
                        </label>
                    </div>
                    <label>
                        Ссылка на изображение
                        <input name="imageUrl" value={draft.imageUrl} onChange={handleChange} />
                    </label>
                    <label className={styles.checkboxRow}>
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={draft.isActive}
                            onChange={handleChange}
                        />
                        Товар активен
                    </label>
                    <button
                        className={common.primaryButton}
                        type="submit"
                        disabled={mutationStatus === 'loading'}
                    >
                        {mutationStatus === 'loading'
                            ? 'Сохраняем…'
                            : editingId
                                ? 'Сохранить изменения'
                                : 'Создать товар'}
                    </button>
                </form>
            </div>
        </section>
    );
}
