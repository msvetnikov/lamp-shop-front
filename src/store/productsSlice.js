import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchJson, PRODUCTS_BASE_URL } from '../api/client.js';

const FALLBACK_IMAGE_URL =
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80';

function toNumber(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function buildShortDescription(description) {
    const trimmed = description?.trim();
    if (!trimmed) return 'Описание отсутствует.';
    return trimmed.length > 120 ? `${trimmed.slice(0, 120).trim()}…` : trimmed;
}

function buildRussianShortDescription(product) {
    const name = product?.name ?? '';
    const sku = product?.sku ?? '';

    if (sku.startsWith('SMART')) {
        return 'Умная лампочка для настройки яркости и оттенка света со смартфона.';
    }
    if (sku.startsWith('FIL')) {
        return 'Филаментная лампочка с декоративным теплым свечением.';
    }
    if (sku.startsWith('GU10')) {
        return 'Спот-лампочка для акцентного и направленного освещения.';
    }
    if (sku.startsWith('G9')) {
        return 'Компактная капсульная лампочка для небольших светильников.';
    }
    if (sku.startsWith('GX53')) {
        return 'Плоская лампочка для потолочных и мебельных светильников.';
    }
    if (sku.startsWith('MR16')) {
        return 'Лампочка MR16 для трековых и точечных светильников.';
    }
    if (sku.startsWith('T8')) {
        return 'Линейная лампа для офисов и рабочих зон.';
    }
    if (sku.startsWith('B22')) {
        return 'Классическая лампочка с цоколем B22 для повседневного света.';
    }
    if (sku.startsWith('E14')) {
        return 'Компактная лампочка E14 для бра, ночников и декоративных светильников.';
    }
    if (sku.startsWith('E27') || sku.startsWith('LED')) {
        return 'Универсальная лампочка для дома, учебы и рабочего освещения.';
    }

    if (name.toLowerCase().includes('candle')) {
        return 'Лампочка в форме свечи для декоративного и мягкого света.';
    }

    return 'Лампочка для повседневного освещения и комфортного света.';
}

function deriveCategory(sku, name) {
    const skuToken = sku?.split('-')[0];
    if (skuToken) return skuToken.toUpperCase();

    const nameToken = name?.split(' ')[0];
    if (nameToken) return nameToken.toUpperCase();

    return 'ЛАМПЫ';
}

export function normalizeProduct(product) {
    return {
        id: product.id,
        name: product.name ?? 'Без названия',
        sku: product.sku ?? '—',
        description: product.description ?? '',
        shortDescription: buildRussianShortDescription(product),
        price: toNumber(product.price),
        stock: toNumber(product.stock),
        imageUrl: product.image_url || FALLBACK_IMAGE_URL,
        isActive: product.is_active ?? true,
        category: deriveCategory(product.sku, product.name),
        createdAt: product.created_at ?? new Date().toISOString()
    };
}

export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async (_, { rejectWithValue }) => {
        try {
            const data = await fetchJson(
                `${PRODUCTS_BASE_URL}/products?limit=100&offset=0&is_active=true`
            );
            return Array.isArray(data) ? data.map(normalizeProduct) : [];
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось загрузить товары');
        }
    }
);

export const fetchProductById = createAsyncThunk(
    'products/fetchProductById',
    async (productId, { rejectWithValue }) => {
        try {
            const data = await fetchJson(`${PRODUCTS_BASE_URL}/products/${productId}`);
            return normalizeProduct(data);
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось загрузить товар');
        }
    }
);

const productsSlice = createSlice({
    name: 'products',
    initialState: {
        items: [],
        status: 'idle',
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Не удалось загрузить товары';
            })
            .addCase(fetchProductById.pending, (state) => {
                if (state.items.length === 0) {
                    state.status = 'loading';
                }
                state.error = null;
            })
            .addCase(fetchProductById.fulfilled, (state, action) => {
                const existingIndex = state.items.findIndex((item) => item.id === action.payload.id);
                if (existingIndex === -1) {
                    state.items.push(action.payload);
                } else {
                    state.items[existingIndex] = action.payload;
                }
                if (state.items.length > 0) {
                    state.status = 'succeeded';
                }
            })
            .addCase(fetchProductById.rejected, (state, action) => {
                if (state.items.length === 0) {
                    state.status = 'failed';
                }
                state.error = action.payload || 'Не удалось загрузить товар';
            });
    }
});

export default productsSlice.reducer;
