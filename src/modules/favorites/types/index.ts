/**
 * Tipos específicos do módulo Favorites
 * Estes tipos estendem e complementam os tipos compartilhados
 */

// ============================================
// Favorite Types
// ============================================

export interface Favorite {
  id: string;
  itemId: string;
  itemType: 'file' | 'folder';
  itemName: string;
  itemPath?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FavoriteItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path?: string;
  size?: number;
  createdAt: Date;
  updatedAt: Date;
  isFavorite: boolean;
}

export interface FavoriteStats {
  totalFavorites: number;
  favoriteFiles: number;
  favoriteFolders: number;
}

// ============================================
// Favorite Store Types
// ============================================

export interface FavoriteStoreState {
  favorites: Favorite[];
  isLoading: boolean;
  error: string | null;
}

export interface FavoriteStoreActions {
  addFavorite: (favorite: Favorite) => void;
  removeFavorite: (itemId: string) => void;
  setFavorites: (favorites: Favorite[]) => void;
  isFavorite: (itemId: string) => boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

// ============================================
// Favorite Service Response Types
// ============================================

export interface FavoriteServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
