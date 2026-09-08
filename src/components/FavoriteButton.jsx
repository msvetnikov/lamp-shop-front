import { Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite } from '../store/favoritesSlice.js';

export default function FavoriteButton({ product }) {
  const dispatch = useDispatch();
  const saved = useSelector(state => state.favorites.includes(product.id));
  const title = saved ? 'Убрать из избранного' : 'Добавить в избранное';
  return (
    <button className="favorite" type="button" aria-label={title + ' — ' + product.name}
      title={title} aria-pressed={saved} onClick={() => dispatch(toggleFavorite(product.id))}>
      <Heart size={21} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
