'use client';

/**
 * Componente FavoriteButton
 * 
 * Botão para marcar/desmarcar favorito
 */

import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useIsFavorite, useFavoriteActions } from '../hooks';
import { favoriteService } from '../services';

interface FavoriteButtonProps {
  itemId: string;
  itemType: 'file' | 'folder';
  itemName: string;
  itemPath?: string;
  onToggle?: (isFavorite: boolean) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function FavoriteButton({
  itemId,
  itemType,
  itemName,
  itemPath,
  onToggle,
  className = '',
  size = 'md',
}: FavoriteButtonProps) {
  const isFavorite = useIsFavorite(itemId);
  const { addFavorite, removeFavorite } = useFavoriteActions();
  const [isLoading, setIsLoading] = useState(false);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const handleToggleFavorite = async () => {
    setIsLoading(true);
    try {
      if (isFavorite) {
        const response = await favoriteService.removeFavorite(itemId);
        if (response.success) {
          removeFavorite(itemId);
          onToggle?.(false);
        }
      } else {
        const response = await favoriteService.addFavorite(
          itemId,
          itemType,
          itemName,
          itemPath
        );
        if (response.success && response.data) {
          addFavorite(response.data);
          onToggle?.(true);
        }
      }
    } catch (error) {
      console.error('Erro ao alternar favorito:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={isLoading}
      className={`p-1 transition-colors ${
        isFavorite
          ? 'text-yellow-500 hover:text-yellow-600'
          : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
      } ${className}`}
      title={isFavorite ? 'Remover de favoritos' : 'Adicionar aos favoritos'}
    >
      <Star
        className={`${sizeClasses[size]} ${isFavorite ? 'fill-current' : ''}`}
      />
    </button>
  );
}
