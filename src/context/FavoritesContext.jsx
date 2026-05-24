import PropTypes from 'prop-types';
import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from './ToastContext.jsx';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useLocalStorage('eventify-favorites', []);
  const { showToast } = useToast();

  function isFavorite(eventId) {
    return favorites.some((id) => String(id) === String(eventId));
  }

  function toggleFavorite(event) {
    setFavorites((items) => {
      const exists = items.some((id) => String(id) === String(event.id));
      showToast(exists ? 'Removed from favorites' : `${event.title} added to favorites`);
      return exists ? items.filter((id) => String(id) !== String(event.id)) : [...items, event.id];
    });
  }

  const value = useMemo(() => ({ favorites, isFavorite, toggleFavorite }), [favorites]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

FavoritesProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error('useFavorites must be used inside FavoritesProvider');
  }

  return context;
}
