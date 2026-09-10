import { createSlice } from '@reduxjs/toolkit';

const CART_STORAGE_KEY = 'lamp-store-cart';

function clampQuantity(value, maxQuantity) {
    const safeValue = Number.isFinite(value) ? value : 1;
    const safeMax = Number.isFinite(maxQuantity) ? maxQuantity : safeValue;
    return Math.max(1, Math.min(safeValue, safeMax, 9999));
}

export function loadCartState() {
    if (typeof window === 'undefined') return { items: [] };

    try {
        const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
        if (!Array.isArray(stored)) return { items: [] };

        const items = stored
            .map((item) => ({
                productId: item?.productId ?? item?.id,
                quantity: Number(item?.quantity)
            }))
            .filter((item) => typeof item.productId === 'string' && item.productId &&
                Number.isSafeInteger(item.quantity) && item.quantity > 0);

        return { items };
    } catch {
        return { items: [] };
    }
}

export function saveCartState(cartState) {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartState.items));
    } catch {
        // Ignore persistence failures (private mode, storage limits, etc.).
    }
}

const cartSlice = createSlice({
    name: 'cart',
    initialState: loadCartState(),
    reducers: {
        addItem(state, action) {
            const { productId, maxQuantity = Number.POSITIVE_INFINITY } = action.payload ?? {};
            if (!productId || maxQuantity <= 0) return;

            const existing = state.items.find((item) => item.productId === productId);
            if (existing) {
                existing.quantity = clampQuantity(existing.quantity + 1, maxQuantity);
                return;
            }

            state.items.push({
                productId,
                quantity: clampQuantity(1, maxQuantity)
            });
        },
        increaseQuantity(state, action) {
            const { productId, maxQuantity = Number.POSITIVE_INFINITY } = action.payload ?? {};
            const existing = state.items.find((item) => item.productId === productId);
            if (!existing || maxQuantity <= 0) return;
            existing.quantity = clampQuantity(existing.quantity + 1, maxQuantity);
        },
        decreaseQuantity(state, action) {
            const productId = action.payload;
            const existing = state.items.find((item) => item.productId === productId);
            if (!existing) return;
            existing.quantity -= 1;
            if (existing.quantity <= 0) {
                state.items = state.items.filter((item) => item.productId !== productId);
            }
        },
        removeItem(state, action) {
            const productId = action.payload;
            state.items = state.items.filter((item) => item.productId !== productId);
        },
        clearCart(state) {
            state.items = [];
        }
    }
});

export const { addItem, increaseQuantity, decreaseQuantity, removeItem, clearCart } =
    cartSlice.actions;

export default cartSlice.reducer;
