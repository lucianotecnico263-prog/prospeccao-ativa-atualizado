'use client';

/**
 * Hook useFavoriteStore
 * 
 * Gerencia o estado de favoritos usando Zustand
 */

import { create } from 'zustand';
import type {
  Favorite,
  FavoriteStoreState,
  FavoriteStoreActions,
} from '../types';

type FavoriteStore = FavoriteStoreState & FavoriteStoreActions;

export const useFavoriteStore = create<FavoriteStore>((set) => ({
  // Estado inicial
  favorites: [],
  isLoading: false,
  error: null,

  // Ações
  addFavorite: (favorite) =>
    set((state) => ({
      favorites: [favorite, ...state.favorites],
    })),

  removeFavorite: (itemId) =>
    set((state) => ({
      favorites: state.favorites.filter((f) => f.itemId !== itemId),
    })),

  setFavorites: (favorites) =>
    set({
      favorites,
    }),

  isFavorite: (itemId) => {
    const state = useFavoriteStore.getState();
    return state.favorites.some((f) => f.itemId === itemId);
  },

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),

  reset: () =>
    set({
      favorites: [],
      error: null,
    }),
}));

/**
 * Hook para obter lista de favoritos
 */
export function useFavorites() {
  return useFavoriteStore((state) => state.favorites);
}

/**
 * Hook para verificar se um item é favorito
 */
export function useIsFavorite(itemId: string) {
  return useFavoriteStore((state) =>
    state.favorites.some((f) => f.itemId === itemId)
  );
}

/**
 * Hook para obter ações de favoritos
 */
export function useFavoriteActions() {
  return useFavoriteStore((state) => ({
    addFavorite: state.addFavorite,
    removeFavorite: state.removeFavorite,
    setFavorites: state.setFavorites,
  }));
}
