export function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    return '—';
  }
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0
  }).format(amount);
}

export function calculateCartTotal(items) {
  return items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
}
