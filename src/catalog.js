const shapeByPhoto = [
  'disc', 'spot', 'classic', 'large', 'spot', 'mr16', 'disc', 'classic',
  'large', 'disc', 'tube', 'globe', 'gu10', 'candle', 'high-power', 'edison',
  'globe', 'classic', 'disc', 'high-power', 'gu10', 'classic', 'classic'
];

export const temperatureNames = {
  warm: 'Тёплый',
  neutral: 'Нейтральный',
  cool: 'Холодный'
};

export function temperature(kelvin) {
  if (!kelvin) return '';
  if (kelvin < 3500) return 'warm';
  return kelvin <= 5000 ? 'neutral' : 'cool';
}

export function normalizeProduct(row) {
  const match = row.image_url?.match(/^\/images\/bulb-(\d{2})\.png$/);
  const shape = match && shapeByPhoto[Number(match[1]) - 1];
  const photo = row.image_url || '';
  const socket = row.socket || row.sku?.match(/^(E27|E14|GU10|GU5\.3|G9|GX53)\b/i)?.[0].toUpperCase();
  const watts = Number(row.watts) || null;
  const kelvin = row.kelvin || null;
  const specs = [socket, watts && watts.toLocaleString('ru-RU') + ' Вт', kelvin && kelvin + ' К'];
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    description: row.description ?? '',
    price: Number(row.price),
    stock: row.stock,
    isActive: row.is_active,
    createdAt: row.created_at,
    socket, watts, kelvin,
    category: socket,
    shortDescription: specs.filter(Boolean).join(' · ') || row.sku,
    imageUrl: photo,
    preview: shape ? '/images/' + shape + '.webp' : photo
  };
}

export function availableSockets(products) {
  const sockets = [...new Set(products.map(product => product.socket).filter(Boolean))];
  const order = ['E27', 'E14', 'GU10', 'GX53', 'GU5.3'];
  const rank = socket => order.includes(socket) ? order.indexOf(socket) : order.length;
  return sockets.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

function searchText(value) {
  return value.toLowerCase().replaceAll('ё', 'е').replaceAll('к', 'k')
    .replaceAll('е', 'e').replaceAll(',', '.').replace(/(\d)\s+(?=k|вт)/g, '$1');
}

export function filterProducts(products, filters) {
  const { q = '', socket, light, stock, min, max, sort, watts } = filters;
  const terms = searchText(q.trim()).split(/\s+/);
  const matches = products.filter(product => {
    if (socket && product.socket !== socket) return false;
    if (light && temperature(product.kelvin) !== light) return false;
    if (stock && !product.stock) return false;
    if (min && product.price < Number(min)) return false;
    if (max && product.price > Number(max)) return false;
    if (watts && product.watts !== Number(watts)) return false;
    const text = searchText([product.name, product.sku, product.description, product.shortDescription,
      temperatureNames[temperature(product.kelvin)]].join(' '));
    return terms.every(term => text.includes(term));
  });
  if (sort === 'asc') matches.sort((a, b) => a.price - b.price);
  if (sort === 'desc') matches.sort((a, b) => b.price - a.price);
  if (sort === 'power') matches.sort((a, b) => b.watts - a.watts);
  return matches;
}

export function itemCount(count) {
  const form = new Intl.PluralRules('ru').select(count);
  const word = { one: 'товар', few: 'товара' }[form] || 'товаров';
  return count + ' ' + word;
}
