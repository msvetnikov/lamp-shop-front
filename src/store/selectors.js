import { createSelector } from '@reduxjs/toolkit';
import { calculateCartTotal } from '../utils.js';

export const selectProductsState = (state) => state.products;
export const selectProducts = (state) => state.products.items;
export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;

export const selectProductById = (state, productId) =>
    state.products.items.find((item) => item.id === productId);

export const selectCartItems = (state) => state.cart.items;

export const selectCartCount = createSelector([selectCartItems], (items) =>
    items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartItemsDetailed = createSelector(
    [selectCartItems, selectProducts],
    (items, products) => {
        const productMap = new Map(products.map((product) => [product.id, product]));
        return items.map(({ productId, quantity }) => {
            const product = productMap.get(productId);
            if (!product?.isActive) {
                return { id: productId, name: 'Товар снят с продажи', quantity, stock: 0, price: 0 };
            }
            return { ...product, quantity };
        });
    }
);

export const selectCartTotal = createSelector([selectCartItemsDetailed], (items) =>
    calculateCartTotal(items.filter(item => item.stock > 0))
);

export const selectCartReady = createSelector(
    [selectCartItemsDetailed, selectProductsStatus],
    (items, status) => status === 'succeeded' && items.length > 0 &&
        items.every(item => item.quantity > 0 && item.quantity <= item.stock)
);

export const selectOrdersStatus = (state) => state.orders.status;
export const selectOrdersError = (state) => state.orders.error;
export const selectLastOrder = (state) => state.orders.lastOrder;

export const selectAuthToken = (state) => state.auth.token;
export const selectAuthProfile = (state) => state.auth.profile;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;
export const selectIsAuthenticated = (state) => Boolean(state.auth.token);

export const selectAdminProducts = (state) => state.adminProducts.items;
export const selectAdminProductsStatus = (state) => state.adminProducts.status;
export const selectAdminProductsError = (state) => state.adminProducts.error;
export const selectAdminProductsMutationStatus = (state) =>
    state.adminProducts.mutationStatus;
export const selectAdminProductsMutationError = (state) =>
    state.adminProducts.mutationError;

export const selectAdminOrders = (state) => state.adminOrders.items;
export const selectAdminOrdersStatus = (state) => state.adminOrders.status;
export const selectAdminOrdersError = (state) => state.adminOrders.error;
export const selectAdminOrdersUpdateStatus = (state) => state.adminOrders.updateStatus;
export const selectAdminOrdersUpdateError = (state) => state.adminOrders.updateError;
