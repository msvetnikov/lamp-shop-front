import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchJsonWithAuth, ORDERS_BASE_URL, STORE_TOKEN } from '../api/client.js';
import { clearCart } from './cartSlice.js';

function toNumber(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

export function normalizeOrder(order) {
    return {
        id: order.id,
        status: order.status,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        customerEmail: order.customer_email,
        deliveryAddress: order.delivery_address,
        totalAmount: toNumber(order.total_amount),
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        items: (order.items ?? []).map((item) => ({
            id: item.id,
            productId: item.product_id,
            productName: item.product_name,
            unitPrice: toNumber(item.unit_price),
            quantity: item.quantity,
            lineTotal: toNumber(item.line_total)
        }))
    };
}

export const createOrder = createAsyncThunk(
    'orders/createOrder',
    async (form, { getState, dispatch, rejectWithValue }) => {
        const state = getState();
        const cartItems = state.cart.items;

        if (!cartItems.length) {
            return rejectWithValue('Корзина пуста');
        }

        const payload = {
            customer_name: form.customerName,
            customer_phone: form.customerPhone,
            customer_email: form.customerEmail || null,
            delivery_address: form.deliveryAddress || null,
            items: cartItems.map((item) => ({
                product_id: item.productId,
                quantity: item.quantity
            }))
        };

        try {
            const authToken = state.auth?.token || STORE_TOKEN;
            const data = await fetchJsonWithAuth(`${ORDERS_BASE_URL}/orders`, authToken, {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            const normalized = normalizeOrder(data);
            dispatch(clearCart());
            return normalized;
        } catch (error) {
            return rejectWithValue(error.message ?? 'Не удалось оформить заказ');
        }
    }
);

const ordersSlice = createSlice({
    name: 'orders',
    initialState: {
        list: [],
        status: 'idle',
        error: null,
        lastOrder: null
    },
    reducers: {
        clearOrderError(state) {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(createOrder.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.lastOrder = action.payload;
                state.list.unshift(action.payload);
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Не удалось оформить заказ';
            });
    }
});

export const { clearOrderError } = ordersSlice.actions;

export default ordersSlice.reducer;
