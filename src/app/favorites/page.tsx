'use client';

/**
 * Página de Favoritos
 * 
 * Demonstra a funcionalidade do módulo Favorites
 */

import React, { useEffect } from 'react';
import { FavoritesList, useFavoriteStore } from '@/modules/favorites';
import { favoriteService } from '@/modules/favorites/services';

export default function FavoritesPage() {
  const { setFavorites, setLoading } = useFavoriteStore();

  /**
   * Carregar favoritos ao montar o componente
   */
  useEffect(() => {
    const loadFavorites = async () => {
      setLoading(true);
      try {
        const response = await favoriteService.getFavorites();
        if (response.success && response.data) {
          setFavorites(response.data);
        }
      } catch (error) {
        console.error('Erro ao carregar favoritos:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, [setFavorites, setLoading]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Favoritos
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Seus arquivos e pastas favoritos em um só lugar
        </p>
      </div>

      {/* Conteúdo Principal */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <FavoritesList />
      </div>

      {/* Instruções */}
      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
          Como usar Favoritos
        </h2>
        <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li>✓ Clique no ícone de estrela para marcar um arquivo ou pasta como favorito</li>
          <li>✓ Favoritos aparecem automaticamente nesta página</li>
          <li>✓ Remova um favorito clicando no ícone de lixeira</li>
          <li>✓ Favoritos são ordenados por data de adição (mais recentes primeiro)</li>
          <li>✓ Acesse seus favoritos rapidamente de qualquer lugar da aplicação</li>
        </ul>
      </div>
    </div>
  );
}
