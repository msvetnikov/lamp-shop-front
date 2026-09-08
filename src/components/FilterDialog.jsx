import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { availableSockets, filterProducts, itemCount, temperatureNames } from '../catalog.js';
import common from '../ui/common.module.css';
import styles from './FilterDialog.module.css';

export default function FilterDialog({ products, filters, onApply, onClose }) {
  const ref = useRef(null);
  const [values, setValues] = useState(filters);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const result = filterProducts(products, values);
  const powers = [...new Set(products.map(product => product.watts).filter(Boolean))].sort((a, b) => a - b);
  const invalid = values.min && values.max && Number(values.min) > Number(values.max);

  function field(key) {
    return {
      value: values[key] || '',
      onChange: event => setValues({ ...values, [key]: event.target.value })
    };
  }

  return (
    <dialog ref={ref} aria-labelledby="filter-title" className={styles.dialog}
      onCancel={onClose} onClick={event => { if (event.target === ref.current) onClose(); }}>
      <form onSubmit={event => { event.preventDefault(); onApply(values); }}>
        <header>
          <h2 id="filter-title">Подбор лампы</h2>
          <button type="button" onClick={onClose} aria-label="Закрыть"><X /></button>
        </header>
        <div className={styles.pair}>
          <label>Цоколь
            <select {...field('socket')}>
              <option value="">Любой</option>
              {availableSockets(products).map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Мощность
            <select {...field('watts')}>
              <option value="">Любая</option>
              {powers.map(n => <option key={n} value={n}>{n.toLocaleString('ru-RU')} Вт</option>)}
            </select>
          </label>
        </div>
        <fieldset>
          <legend>Температура света</legend>
          {Object.entries(temperatureNames).map(([id, name], i) => (
            <button type="button" className={styles.light} key={id}
              aria-pressed={values.light === id}
              onClick={() => setValues({ ...values, light: values.light === id ? '' : id })}>
              <i style={{ background: ['#ffb74b', '#f4ecd6', '#badffa'][i] }} />
              {name}<small>{['до 3 500 К', '3 500–5 000 К', 'выше 5 000 К'][i]}</small>
            </button>
          ))}
        </fieldset>
        <div className={styles.pair}>
          <label>Цена от, ₽<input type="number" min="0" step="0.01" placeholder="0" {...field('min')} /></label>
          <label>Цена до, ₽<input type="number" min="0" step="0.01" placeholder="Любая" {...field('max')} /></label>
        </div>
        {invalid && <span role="alert">Минимальная цена выше максимальной</span>}
        <label className={styles.check}>
          <input type="checkbox" checked={Boolean(values.stock)}
            onChange={event => setValues({ ...values, stock: event.target.checked ? '1' : '' })} />
          Только в наличии
        </label>
        <footer>
          <button type="button" className={common.linkButton}
            onClick={() => setValues({ q: filters.q, sort: filters.sort })}>Сбросить</button>
          <button className={common.primaryButton} disabled={Boolean(invalid) || !result.length}>
            {result.length ? 'Показать ' + itemCount(result.length) : 'Нет совпадений'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
