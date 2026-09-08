export const PRODUCTS_BASE_URL = import.meta.env?.VITE_PRODUCTS_API_URL ?? 'http://127.0.0.1:8001';
export const ORDERS_BASE_URL = import.meta.env?.VITE_ORDERS_API_URL ?? 'http://127.0.0.1:8002';
export const AUTH_BASE_URL = import.meta.env?.VITE_AUTH_API_URL ?? 'http://127.0.0.1:8000';
export const STORE_TOKEN = import.meta.env?.VITE_STORE_TOKEN ?? '';

const messages = {
  'Invalid credentials': 'Неверный логин или пароль.',
  'Product SKU already exists': 'Товар с таким артикулом уже есть.',
  'Product not found': 'Товар больше не продаётся.',
  'Insufficient stock': 'Количество на складе изменилось. Проверьте корзину.',
  'Product is inactive': 'Один из товаров снят с продажи. Проверьте корзину.',
  'Price changed': 'Цена изменилась. Проверьте новую сумму заказа.',
  'Order already closed': 'Этот заказ уже закрыт.'
};

export async function fetchJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error('Сервис недоступен. Проверьте соединение и попробуйте ещё раз.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || data == null) {
    const fallback = response.status === 422
      ? 'Проверьте заполненные поля.'
      : 'Не удалось выполнить запрос. Попробуйте ещё раз.';
    const error = new Error(messages[data?.detail] || fallback);
    error.status = response.status;
    throw error;
  }
  return data;
}

export function fetchJsonWithAuth(url, token, options = {}) {
  return fetchJson(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    }
  });
}

export async function fetchPages(url, token) {
  const pageSize = 100;
  const separator = url.includes('?') ? '&' : '?';
  const items = [];
  for (let offset = 0; ; offset += pageSize) {
    const page = await fetchJsonWithAuth(url + separator + 'limit=' + pageSize + '&offset=' + offset, token);
    if (!Array.isArray(page)) throw new Error('Не удалось загрузить список.');
    items.push(...page);
    if (page.length < pageSize) return items;
  }
}
