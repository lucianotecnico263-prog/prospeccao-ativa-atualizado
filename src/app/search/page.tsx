'use client';

/**
 * Página de Pesquisa Global
 * 
 * Demonstra a funcionalidade do módulo Search
 */

import React, { useEffect } from 'react';
import { SearchField, SearchResults, useSearchStore } from '@/modules/search';
import { searchService } from '@/modules/search/services';
import type { SearchResult } from '@/modules/search/types';

export default function SearchPage() {
  const { setResults } = useSearchStore();

  /**
   * Construir índice ao montar o componente
   */
  useEffect(() => {
    const buildIndex = async () => {
      // Dados de exemplo para o índice
      const mockItems = [
        {
          id: 'file_1',
          name: 'Relatório Trimestral',
          type: 'file' as const,
          path: '/documentos/relatorios',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'file_2',
          name: 'Planilha de Vendas',
          type: 'file' as const,
          path: '/documentos/vendas',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'folder_1',
          name: 'Documentos',
          type: 'folder' as const,
          path: '/',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'folder_2',
          name: 'Imagens',
          type: 'folder' as const,
          path: '/',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      await searchService.buildIndex(mockItems);
    };

    buildIndex();
  }, []);

  const handleResultClick = (result: SearchResult) => {
    // Ação ao clicar no resultado
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Pesquisa Global
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Encontre seus arquivos e pastas instantaneamente
        </p>
      </div>

      {/* Campo de Pesquisa */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <SearchField
          placeholder="Digite para pesquisar arquivos e pastas..."
          onResultClick={handleResultClick}
          showResults={true}
          maxResults={10}
        />
      </div>

      {/* Resultados */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <SearchResults
          onResultClick={handleResultClick}
          maxResults={20}
        />
      </div>

      {/* Instruções */}
      <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-3">
          Recursos de Pesquisa
        </h2>
        <ul className="space-y-2 text-sm text-green-800 dark:text-green-200">
          <li>✓ Pesquisa instantânea enquanto você digita</li>
          <li>✓ Busca por nome de arquivo ou pasta</li>
          <li>✓ Busca parcial (não precisa de correspondência exata)</li>
          <li>✓ Insensível a maiúsculas/minúsculas</li>
          <li>✓ Destaque visual dos termos encontrados</li>
          <li>✓ Ordenação por relevância</li>
          <li>✓ Informações detalhadas de cada resultado</li>
        </ul>
      </div>
    </div>
  );
}
