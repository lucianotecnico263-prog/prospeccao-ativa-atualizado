'use client';

/**
 * Componente FavoritesList
 * 
 * Exibe lista de favoritos
 */

import React, { useEffect, useState } from 'react';
import { Trash2, File, Folder } from 'lucide-react';
import { useFavorites, useFavoriteActions } from '../hooks';
import { favoriteService } from '../services';
import type { Favorite } from '../types';

interface FavoritesListProps {
  onFavoriteRemoved?: () => void;
  className?: string;
}

export function FavoritesList({
  onFavoriteRemoved,
  className = '',
}: FavoritesListProps) {
  const favorites = useFavorites();
  const { removeFavorite } = useFavoriteActions();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRemoveFavorite = async (favorite: Favorite) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await favoriteService.removeFavorite(favorite.itemId);
      if (response.success) {
        removeFavorite(favorite.itemId);
        onFavoriteRemoved?.();
      } else {
        setError(response.error || 'Erro ao remover favorito');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-200">
          {error}
        </div>
      )}

      {favorites.length > 0 ? (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 px-2">
            Favoritos ({favorites.length})
          </h3>
          {favorites.map((favorite) => (
            <div
              key={favorite.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {favorite.itemType === 'file' ? (
                  <File className="w-4 h-4 text-blue-500 flex-shrink-0" />
                ) : (
                  <Folder className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {favorite.itemName}
                  </p>
                  {favorite.itemPath && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {favorite.itemPath}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleRemoveFavorite(favorite)}
                disabled={isLoading}
                className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                title="Remover de favoritos"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
          Nenhum favorito adicionado ainda
        </p>
      )}
    </div>
  );
}
