import { createSlice } from '@reduxjs/toolkit';

const key = 'lamp-store-favorites';

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) return saved.filter(id => typeof id === 'string');
  } catch {
    // Без доступа к хранилищу избранное работает до закрытия страницы.
  }
  return [];
}

export function saveFavorites(ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Изменения уже сохранены в Redux.
  }
}

const favorites = createSlice({
  name: 'favorites',
  initialState: loadFavorites,
  reducers: {
    toggleFavorite(state, { payload: id }) {
      if (state.includes(id)) return state.filter(item => item !== id);
      state.push(id);
    }
  }
});

export const { toggleFavorite } = favorites.actions;
export default favorites.reducer;
