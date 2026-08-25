import { useEffect, useMemo, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { getProductById } from './data/products.js';
import CartPage from './pages/CartPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import ConfirmationPage from './pages/ConfirmationPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import { calculateCartTotal } from './utils.js';

const CART_STORAGE_KEY = 'lamp-store-cart';

function readStoredCart() {
  try {
    const storedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    return Array.isArray(storedCart) ? storedCart : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cart, setCart] = useState(readStoredCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const cartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = getProductById(item.id);
          return product ? { ...product, quantity: item.quantity } : null;
        })
        .filter(Boolean),
    [cart]
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  function addToCart(productId) {
    setCart((current) => {
      const product = getProductById(productId);
      if (!product) return current;

      const existingItem = current.find((item) => item.id === productId);
      if (existingItem) {
        return current.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        );
      }

      return [...current, { id: productId, quantity: 1 }];
    });
  }

  function increaseQuantity(productId) {
    setCart((current) =>
      current.map((item) => {
        const product = getProductById(item.id);
        if (item.id !== productId || !product) return item;
        return { ...item, quantity: Math.min(item.quantity + 1, product.stock) };
      })
    );
  }

  function decreaseQuantity(productId) {
    setCart((current) =>
      current
        .map((item) => (item.id === productId ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId) {
    setCart((current) => current.filter((item) => item.id !== productId));
  }

  function submitOrder(form) {
    const order = {
      id: `SM-${Date.now().toString().slice(-6)}`,
      ...form,
      total: calculateCartTotal(cartItems),
      items: cartItems
    };
    setCart([]);
    return order;
  }

  return (
    <Routes>
      <Route element={<Layout cartCount={cartCount} />}>
        <Route index element={<CatalogPage onAddToCart={addToCart} />} />
        <Route path="products/:productId" element={<ProductPage onAddToCart={addToCart} />} />
        <Route
          path="cart"
          element={
            <CartPage
              items={cartItems}
              onDecrease={decreaseQuantity}
              onIncrease={increaseQuantity}
              onRemove={removeFromCart}
            />
          }
        />
        <Route
          path="checkout"
          element={<CheckoutPage items={cartItems} onSubmitOrder={submitOrder} />}
        />
        <Route path="order-confirmation" element={<ConfirmationPage />} />
        <Route path="*" element={<CatalogPage onAddToCart={addToCart} />} />
      </Route>
    </Routes>
  );
}
