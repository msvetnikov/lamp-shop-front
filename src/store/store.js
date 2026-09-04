import { configureStore } from '@reduxjs/toolkit';
import adminOrdersReducer from './adminOrdersSlice.js';
import adminProductsReducer from './adminProductsSlice.js';
import authReducer from './authSlice.js';
import cartReducer, { loadCartState, saveCartState } from './cartSlice.js';
import ordersReducer from './ordersSlice.js';
import productsReducer from './productsSlice.js';

export const store = configureStore({
    reducer: {
        products: productsReducer,
        cart: cartReducer,
        orders: ordersReducer,
        auth: authReducer,
        adminProducts: adminProductsReducer,
        adminOrders: adminOrdersReducer
    },
    preloadedState: {
        cart: loadCartState()
    }
});

store.subscribe(() => {
    saveCartState(store.getState().cart);
});
