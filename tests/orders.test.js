import assert from 'node:assert/strict';
import test from 'node:test';
import { configureStore } from '@reduxjs/toolkit';
import cart from '../src/store/cartSlice.js';
import orders, { buildOrder, createOrder } from '../src/store/ordersSlice.js';
import products from '../src/store/productsSlice.js';
import { fetchPages } from '../src/api/client.js';

const form = {
  customerName: ' Ирина ',
  customerPhone: '+7 (999) 555-55-55',
  customerEmail: '',
  deliveryAddress: 'Москва, Садовая, 7',
  payment: 'cash'
};

function checkoutStore() {
  return configureStore({
    reducer: { cart, orders, products },
    preloadedState: {
      cart: { items: [{ productId: 'a', quantity: 3 }] },
      products: {
        status: 'succeeded',
        items: [{ id: 'a', price: 99.95, stock: 3, isActive: true }]
      }
    }
  });
}

test('В заказ попадают способ оплаты и сумма в рублях с копейками', () => {
  const request = buildOrder(form, checkoutStore().getState());
  assert.equal(request.customer_name, 'Ирина');
  assert.equal(request.payment, 'cash');
  assert.equal(request.expected_total, '299.85');
  assert.equal(request.customer_email, null);
  assert.deepEqual(request.items, [{ product_id: 'a', quantity: 3 }]);
});

test('Для покупки не нужен токен, повторная отправка блокируется', async t => {
  const store = checkoutStore();
  const post = t.mock.fn(() => Response.json({
    id: 'order', payment: 'cash', total_amount: '299.85', items: []
  }));
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    if (url.includes('/products?')) return Response.json([]);
    assert.equal(opts.headers.Authorization, undefined);
    return post();
  });
  const result = store.dispatch(createOrder(form));
  await store.dispatch(createOrder(form));
  await result;
  assert.equal(post.mock.callCount(), 1);
  assert.deepEqual(store.getState().cart.items, []);
  assert.equal(store.getState().orders.lastOrder.id, 'order');
});

test('Если цена изменилась, корзина сохраняется', async t => {
  const store = checkoutStore();
  t.mock.method(globalThis, 'fetch', async url => url.includes('/orders')
    ? Response.json({ detail: 'Price changed' }, { status: 409 })
    : Response.json([]));
  await store.dispatch(createOrder(form));
  assert.equal(store.getState().cart.items.length, 1);
  assert.match(store.getState().orders.error, /Цена изменилась/);
});

test('В каталог попадают товары после сотой позиции', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    const offset = Number(new URL(url).searchParams.get('offset'));
    return Response.json(offset === 0 ? new Array(100).fill({}) : [{ id: 101 }]);
  });
  const list = await fetchPages('http://localhost/products?is_active=true');
  assert.equal(list.length, 101);
  assert.equal(list.at(-1).id, 101);
});
