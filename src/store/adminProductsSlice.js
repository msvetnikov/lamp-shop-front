import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { logout } from './authSlice.js';
import { fetchJsonWithAuth, fetchPages, PRODUCTS_BASE_URL } from '../api/client.js';
import { normalizeProduct } from '../catalog.js';

function toNumber(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function buildProductPayload(draft) {
    return {
        name: draft.name?.trim(),
        sku: draft.sku?.trim(),
        description: draft.description?.trim() || null,
        price: toNumber(draft.price),
        stock: Math.max(0, Math.round(toNumber(draft.stock))),
        socket: draft.socket?.trim().toUpperCase() || null,
        watts: draft.watts ? Number(draft.watts) : null,
        kelvin: draft.kelvin ? Number(draft.kelvin) : null,
        image_url: draft.imageUrl?.trim() || null,
        is_active: Boolean(draft.isActive)
    };
}

export const fetchAdminProducts = createAsyncThunk(
    'adminProducts/fetchAdminProducts',
    async (_, { getState, rejectWithValue }) => {
        const token = getState().auth.token;
        if (!token) {
            return rejectWithValue('Требуется авторизация');
        }

        try {
            const data = await fetchPages(PRODUCTS_BASE_URL + '/products', token);
            return Array.isArray(data) ? data.map(normalizeProduct) : [];
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось загрузить товары');
        }
    },
    { condition: (_, { getState }) => getState().adminProducts.status !== 'loading' }
);

export const createAdminProduct = createAsyncThunk(
    'adminProducts/createAdminProduct',
    async (draft, { getState, rejectWithValue }) => {
        const token = getState().auth.token;
        if (!token) {
            return rejectWithValue('Требуется авторизация');
        }

        try {
            const data = await fetchJsonWithAuth(`${PRODUCTS_BASE_URL}/products`, token, {
                method: 'POST',
                body: JSON.stringify(buildProductPayload(draft))
            });
            return normalizeProduct(data);
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось создать товар');
        }
    }
);

export const updateAdminProduct = createAsyncThunk(
    'adminProducts/updateAdminProduct',
    async ({ id, updates }, { getState, rejectWithValue }) => {
        const token = getState().auth.token;
        if (!token) {
            return rejectWithValue('Требуется авторизация');
        }

        try {
            const changes = buildProductPayload(updates);
            const original = getState().adminProducts.items.find(item => item.id === id);
            if (original && original.stock === changes.stock) delete changes.stock;
            const data = await fetchJsonWithAuth(`${PRODUCTS_BASE_URL}/products/${id}`, token, {
                method: 'PATCH',
                body: JSON.stringify(changes)
            });
            return normalizeProduct(data);
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось обновить товар');
        }
    }
);

export const deleteAdminProduct = createAsyncThunk(
    'adminProducts/deleteAdminProduct',
    async (productId, { getState, rejectWithValue }) => {
        const token = getState().auth.token;
        if (!token) {
            return rejectWithValue('Требуется авторизация');
        }

        try {
            await fetchJsonWithAuth(`${PRODUCTS_BASE_URL}/products/${productId}`, token, {
                method: 'DELETE'
            });
            return productId;
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось удалить товар');
        }
    }
);

const adminProductsSlice = createSlice({
    name: 'adminProducts',
    initialState: {
        items: [],
        status: 'idle',
        error: null,
        mutationStatus: 'idle',
        mutationError: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(logout.fulfilled, () => adminProductsSlice.getInitialState())
            .addCase(fetchAdminProducts.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAdminProducts.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchAdminProducts.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Не удалось загрузить товары';
            })
            .addCase(createAdminProduct.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(createAdminProduct.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                state.items.unshift(action.payload);
            })
            .addCase(createAdminProduct.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || 'Не удалось создать товар';
            })
            .addCase(updateAdminProduct.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(updateAdminProduct.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                const index = state.items.findIndex((item) => item.id === action.payload.id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            .addCase(updateAdminProduct.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || 'Не удалось обновить товар';
            })
            .addCase(deleteAdminProduct.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(deleteAdminProduct.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                const product = state.items.find(item => item.id === action.payload);
                if (product) product.isActive = false;
            })
            .addCase(deleteAdminProduct.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || 'Не удалось удалить товар';
            });
    }
});

export default adminProductsSlice.reducer;
