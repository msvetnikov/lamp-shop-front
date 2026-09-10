import test from 'node:test';
import assert from 'node:assert/strict';
import cart, { addItem, decreaseQuantity, increaseQuantity } from '../src/store/cartSlice.js';
import { selectCartReady, selectCartItemsDetailed, selectCartTotal } from '../src/store/selectors.js';

const item = { productId: 'abc', maxQuantity: 2 };
const available = { id: 'abc', price: 99.95, stock: 2, isActive: true };
const state = {
  cart: { items: [{ productId: item.productId, quantity: 2 }] },
  products: { status: 'succeeded', items: [available] }
};

test('Корзина ограничивает количество остатком и удаляет последнюю единицу', () => {
  const first = cart({ items: [] }, addItem(item));
  const second = cart(first, increaseQuantity(item));
  assert.deepEqual(cart(second, addItem(item)), state.cart);
  assert.deepEqual(cart(first, decreaseQuantity('abc')), { items: [] });
  assert.equal(selectCartReady(state), true);
  assert.equal(selectCartTotal(state), 199.9);
});

test('Снятый товар можно удалить, но нельзя заказать', () => {
  const removed = { ...state, products: { ...state.products, items: [] } };
  assert.equal(selectCartItemsDetailed(removed)[0].id, item.productId);
  assert.equal(selectCartReady(removed), false);
  assert.equal(selectCartTotal(removed), 0);
});

test('Если на складе осталось меньше штук, нужно сверить корзину', () => {
  const items = [{ ...available, stock: 1 }];
  assert.equal(selectCartReady({ ...state, products: { status: 'succeeded', items } }), false);
  assert.equal(selectCartReady({ ...state, products: { ...state.products, status: 'loading' } }), false);
});
