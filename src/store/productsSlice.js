import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchPages, PRODUCTS_BASE_URL } from '../api/client.js';
import { normalizeProduct } from '../catalog.js';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      return (await fetchPages(PRODUCTS_BASE_URL + '/products?is_active=true')).map(normalizeProduct);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
  { condition: (_, { getState }) => getState().products.status !== 'loading' }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Не удалось загрузить каталог';
      });
  }
});

export default productsSlice.reducer;
