import test from 'node:test';
import assert from 'node:assert/strict';
import { availableSockets, filterProducts, itemCount, normalizeProduct } from '../src/catalog.js';
import favorites, { toggleFavorite } from '../src/store/favoritesSlice.js';

const products = [
  { id: 'a', name: 'Лампа Эдисона', socket: 'E27', watts: '4.00', kelvin: 2200, sku: 'E27-016', price: '389.00', stock: 5 },
  { id: 'b', name: 'Софит', socket: 'GU10', watts: '7.50', kelvin: 4000, sku: 'GU10-002', price: '219.90', stock: 0 },
  { id: 'c', name: 'Лампа', socket: 'E27', watts: '10.00', kelvin: 2700, sku: 'E27-008', price: '149.00', stock: 3 }
].map(normalizeProduct);

test('Поиск по части названия, артикулу и параметрам в любом порядке', () => {
  for (const q of ['эдисон', 'е27-016', '2200К лампа', 'E27 4']) {
    assert.equal(filterProducts(products, { q })[0].id, 'a');
  }
  assert.equal(filterProducts(products, { q: '7,5 софит' })[0].id, 'b');
});

test('Фильтры и сортировка не меняют исходный каталог', () => {
  const values = { socket: 'E27', min: '149', light: 'warm', sort: 'asc', stock: '1' };
  assert.deepEqual(filterProducts(products, values).map(p => p.id), ['c', 'a']);
  assert.deepEqual(availableSockets(products), ['E27', 'GU10']);
  assert.equal(filterProducts(products, { ...values, watts: '10' })[0].id, 'c');
  assert.equal(filterProducts(products, { ...values, light: 'cool' }).length, 0);
  assert.equal(products[0].id, 'a');
});

test('Подписи количества учитывают исключения', () => {
  assert.deepEqual([1, 11, 23].map(itemCount), ['1 товар', '11 товаров', '23 товара']);
});

test('Повторное нажатие убирает товар из избранного', () => {
  const saved = favorites([], toggleFavorite('a'));
  assert.deepEqual(saved, ['a']);
  assert.deepEqual(favorites(saved, toggleFavorite('a')), []);
});
