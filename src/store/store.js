import { configureStore } from '@reduxjs/toolkit';
import adminOrdersReducer from './adminOrdersSlice.js';
import adminProductsReducer from './adminProductsSlice.js';
import authReducer from './authSlice.js';
import cartReducer, { loadCartState, saveCartState } from './cartSlice.js';
import favoritesReducer, { saveFavorites } from './favoritesSlice.js';
import ordersReducer from './ordersSlice.js';
import productsReducer from './productsSlice.js';

export const store = configureStore({
    reducer: {
        products: productsReducer,
        cart: cartReducer,
        favorites: favoritesReducer,
        orders: ordersReducer,
        auth: authReducer,
        adminProducts: adminProductsReducer,
        adminOrders: adminOrdersReducer
    },
    preloadedState: {
        cart: loadCartState()
    }
});

let previous = store.getState();
store.subscribe(() => {
    const next = store.getState();
    if (previous.cart !== next.cart) saveCartState(next.cart);
    if (previous.favorites !== next.favorites) saveFavorites(next.favorites);
    previous = next;
});
