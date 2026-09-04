import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchJsonWithAuth, PRODUCTS_BASE_URL } from '../api/client.js';
import { normalizeProduct } from './productsSlice.js';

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
            const data = await fetchJsonWithAuth(
                `${PRODUCTS_BASE_URL}/products?limit=100&offset=0`,
                token
            );
            return Array.isArray(data) ? data.map(normalizeProduct) : [];
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось загрузить товары');
        }
    }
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
            const data = await fetchJsonWithAuth(`${PRODUCTS_BASE_URL}/products/${id}`, token, {
                method: 'PATCH',
                body: JSON.stringify(buildProductPayload(updates))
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
                state.items = state.items.filter((item) => item.id !== action.payload);
            })
            .addCase(deleteAdminProduct.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || 'Не удалось удалить товар';
            });
    }
});

export default adminProductsSlice.reducer;
