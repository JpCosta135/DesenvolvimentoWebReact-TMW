/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';

export const FavoritesContext = createContext();
export const useFavorites = () => useContext(FavoritesContext);

export const FavoritesProvider = ({ children }) => {

    const [favorites, setFavorites] = useState(() => {
        const savedFavorites = localStorage.getItem('movieFavorites');
        return savedFavorites ? JSON.parse(savedFavorites) : [];
    });

    useEffect(() => {
        localStorage.setItem('movieFavorites', JSON.stringify(favorites));
    }, [favorites]);

    const addFavorite = (item) => {
        // Check BOTH id and media_type to ensure exact match
        const itemExiste = favorites.some(
            (fav) => String(fav.id) === String(item.id) && fav.media_type === item.media_type
        );
        if (!itemExiste) {
            setFavorites([...favorites, item]);
        }
    };

    // Require both itemId and mediaType to prevent deleting the wrong item
    const removeFavorite = (itemId, mediaType) => {
        const novaLista = favorites.filter((fav) => {
            // Keep the item if EITHER the id OR the media_type doesn't match
            return !(String(fav.id) === String(itemId) && fav.media_type === mediaType);
        });
        setFavorites(novaLista);
    };

    // Helper function exposed to check status anywhere in your app
    const isFavorite = (itemId, mediaType) => {
        return favorites.some(
            (fav) => String(fav.id) === String(itemId) && fav.media_type === mediaType
        );
    };

    return (
        <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
};