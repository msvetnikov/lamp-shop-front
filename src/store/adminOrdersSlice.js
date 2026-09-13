import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { logout } from './authSlice.js';
import { fetchJsonWithAuth, fetchPages, ORDERS_BASE_URL } from '../api/client.js';
import { normalizeOrder } from './ordersSlice.js';

export const fetchAdminOrders = createAsyncThunk(
    'adminOrders/fetchAdminOrders',
    async (_, { getState, rejectWithValue }) => {
        const token = getState().auth.token;
        if (!token) {
            return rejectWithValue('Требуется авторизация');
        }

        try {
            const data = await fetchPages(ORDERS_BASE_URL + '/orders', token);
            return Array.isArray(data) ? data.map(normalizeOrder) : [];
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось загрузить заказы');
        }
    },
    { condition: (_, { getState }) => getState().adminOrders.status !== 'loading' }
);

export const updateAdminOrderStatus = createAsyncThunk(
    'adminOrders/updateAdminOrderStatus',
    async ({ orderId, status }, { getState, rejectWithValue }) => {
        const token = getState().auth.token;
        if (!token) {
            return rejectWithValue('Требуется авторизация');
        }

        try {
            const data = await fetchJsonWithAuth(`${ORDERS_BASE_URL}/orders/${orderId}`, token, {
                method: 'PATCH',
                body: JSON.stringify({ status })
            });
            return normalizeOrder(data);
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось обновить статус');
        }
    }
);

const adminOrdersSlice = createSlice({
    name: 'adminOrders',
    initialState: {
        items: [],
        status: 'idle',
        error: null,
        updateStatus: 'idle',
        updateError: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(logout.fulfilled, () => adminOrdersSlice.getInitialState())
            .addCase(fetchAdminOrders.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAdminOrders.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload;
            })
            .addCase(fetchAdminOrders.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Не удалось загрузить заказы';
            })
            .addCase(updateAdminOrderStatus.pending, (state) => {
                state.updateStatus = 'loading';
                state.updateError = null;
            })
            .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
                state.updateStatus = 'succeeded';
                const index = state.items.findIndex((item) => item.id === action.payload.id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            .addCase(updateAdminOrderStatus.rejected, (state, action) => {
                state.updateStatus = 'failed';
                state.updateError = action.payload || 'Не удалось обновить статус';
            });
    }
});

export default adminOrdersSlice.reducer;
