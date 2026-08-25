export const products = [
  {
    id: 'led-e27-warm-10w',
    name: 'Светодиодная лампочка E27 10 Вт',
    sku: 'BLB-E27-010',
    category: 'E27',
    room: 'Кухня',
    price: 190,
    stock: 64,
    rating: 4.8,
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/4c/LED_bulb_800_Lm_Soft_white_2024.agr.jpg',
    shortDescription: 'Теплый свет для комнат, рабочих зон и патронов с цоколем E27.',
    description:
      'Лампочка E27 на 10 Вт дает мягкий теплый свет и подходит для ежедневного освещения кухни, спальни или гостиной. Светодиоды потребляют меньше энергии, почти не нагреваются и служат дольше обычных ламп накаливания.',
    specs: ['Цоколь E27', '10 Вт', '3000 K', 'Световой поток 850 лм']
  },
  {
    id: 'filament-e27-amber',
    name: 'Филаментная лампочка E27 Amber',
    sku: 'BLB-FIL-027',
    category: 'Филаментные',
    room: 'Гостиная',
    price: 290,
    stock: 38,
    rating: 4.7,
    imageUrl:
      'https://images.unsplash.com/photo-1773956230293-939f8aa2283f?auto=format&fit=crop&w=900&q=80',
    shortDescription: 'Декоративная лампочка с янтарной колбой и видимой светодиодной нитью.',
    description:
      'Филаментная лампочка Amber подходит для открытых патронов и декоративных композиций. Янтарное стекло дает уютный оттенок, а светодиодная нить сохраняет винтажный вид без высокого расхода электроэнергии.',
    specs: ['Цоколь E27', '6 Вт', '2700 K', 'Янтарная колба']
  },
  {
    id: 'smart-rgb-e27',
    name: 'Умная лампочка RGB E27',
    sku: 'BLB-RGB-101',
    category: 'Умные',
    room: 'Спальня',
    price: 990,
    stock: 22,
    rating: 4.9,
    imageUrl:
      'https://images.unsplash.com/photo-1711006155490-ec01a0ecf0de?auto=format&fit=crop&w=900&q=80',
    shortDescription: 'Wi-Fi лампочка с регулировкой яркости, температуры и RGB-сценами.',
    description:
      'Умная лампочка подключается к домашней Wi-Fi сети и позволяет менять яркость, цветовую температуру и оттенок света со смартфона. Подходит для сценариев сна, работы, кино и фоновой подсветки.',
    specs: ['Цоколь E27', '9 Вт', '2700-6500 K', 'Wi-Fi и RGB']
  },
  {
    id: 'led-gu10-spot-7w',
    name: 'Светодиодная лампочка GU10 7 Вт',
    sku: 'BLB-GU10-007',
    category: 'GU10',
    room: 'Прихожая',
    price: 230,
    stock: 51,
    rating: 4.6,
    imageUrl:
      'https://images.unsplash.com/photo-1770632067718-5c70b42b3c2e?auto=format&fit=crop&w=900&q=80',
    shortDescription: 'Направленный нейтральный свет для точечных патронов GU10.',
    description:
      'Лампочка GU10 подходит для направленного и встраиваемого освещения. Нейтральный свет помогает равномерно подсветить рабочую зону, коридор, витрину или полки.',
    specs: ['Цоколь GU10', '7 Вт', '4000 K', 'Угол свечения 38 градусов']
  },
  {
    id: 'candle-e14-6w',
    name: 'Лампочка-свеча E14 6 Вт',
    sku: 'BLB-E14-006',
    category: 'E14',
    room: 'Спальня',
    price: 160,
    stock: 76,
    rating: 4.5,
    imageUrl:
      'https://images.unsplash.com/photo-1456139456319-352002cddddd?auto=format&fit=crop&w=900&q=80',
    shortDescription: 'Компактная лампочка для патронов E14, ночников и декоративной подсветки.',
    description:
      'Лампочка-свеча E14 занимает мало места и хорошо подходит для небольших патронов, ночников и декоративной подсветки. Матовая колба смягчает свет и снижает резкие блики.',
    specs: ['Цоколь E14', '6 Вт', '3000 K', 'Матовая колба']
  },
  {
    id: 'halogen-g9-capsule',
    name: 'Галогенная лампочка G9 40 Вт',
    sku: 'BLB-G9-040',
    category: 'G9',
    room: 'Ванная',
    price: 120,
    stock: 45,
    rating: 4.4,
    imageUrl:
      'https://images.unsplash.com/photo-1752391702044-b3c75fde78bd?auto=format&fit=crop&w=900&q=80',
    shortDescription: 'Капсульная лампочка для компактных патронов G9 и мебельной подсветки.',
    description:
      'Галогенная G9 быстро выходит на полную яркость и дает чистый теплый свет. Подходит для подсветки зеркал, витрин и мебельных модулей с патроном G9.',
    specs: ['Цоколь G9', '40 Вт', '2800 K', 'Капсульная форма']
  }
];

export const categories = ['Все', ...new Set(products.map((product) => product.category))];

export function getProductById(id) {
  return products.find((product) => product.id === id);
}
