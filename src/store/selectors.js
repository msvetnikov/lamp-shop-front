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
        return items
            .map((item) => {
                const product = productMap.get(item.productId);
                if (!product) return null;
                return { ...product, quantity: item.quantity };
            })
            .filter(Boolean);
    }
);

export const selectCartTotal = createSelector([selectCartItemsDetailed], (items) =>
    calculateCartTotal(items)
);

export const selectOrdersStatus = (state) => state.orders.status;
export const selectOrdersError = (state) => state.orders.error;
export const selectLastOrder = (state) => state.orders.lastOrder;
