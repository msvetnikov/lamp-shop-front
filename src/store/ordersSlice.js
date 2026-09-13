import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchJson, ORDERS_BASE_URL } from '../api/client.js';
import { clearCart } from './cartSlice.js';
import { fetchProducts } from './productsSlice.js';
import { selectCartReady, selectCartTotal } from './selectors.js';

export function normalizeOrder(order) {
  return {
    id: order.id,
    status: order.status,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email,
    deliveryAddress: order.delivery_address,
    payment: order.payment,
    totalAmount: Number(order.total_amount),
    createdAt: order.created_at,
    updatedAt: order.updated_at,
    items: order.items.map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      unitPrice: Number(item.unit_price),
      quantity: item.quantity,
      lineTotal: Number(item.line_total)
    }))
  };
}

export function buildOrder(form, state) {
  return {
    customer_name: form.customerName.trim(),
    customer_phone: form.customerPhone.trim(),
    customer_email: form.customerEmail.trim() || null,
    delivery_address: form.deliveryAddress.trim(),
    payment: form.payment,
    expected_total: selectCartTotal(state).toFixed(2),
    items: state.cart.items.map(item => ({
      product_id: item.productId,
      quantity: item.quantity
    }))
  };
}

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (form, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    if (!selectCartReady(state)) return rejectWithValue('Проверьте наличие товаров в корзине.');
    try {
      const data = await fetchJson(ORDERS_BASE_URL + '/orders', {
        method: 'POST',
        body: JSON.stringify(buildOrder(form, state))
      });
      const order = normalizeOrder(data);
      dispatch(clearCart());
      dispatch(fetchProducts());
      return order;
    } catch (error) {
      if ([404, 409].includes(error.status)) dispatch(fetchProducts());
      return rejectWithValue(error.message);
    }
  },
  { condition: (_, { getState }) => getState().orders.status !== 'loading' }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { status: 'idle', error: null, lastOrder: null },
  reducers: {
    clearOrderError(state) { state.error = null; }
  },
  extraReducers: builder => {
    builder
      .addCase(createOrder.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.lastOrder = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Не удалось оформить заказ.';
      });
  }
});

export const { clearOrderError } = ordersSlice.actions;
export default ordersSlice.reducer;
