'use client';

/**
 * Componente SearchResults
 * 
 * Exibe resultados de pesquisa em formato de lista
 */

import React from 'react';
import { File, Folder, Clock } from 'lucide-react';
import { useSearchResults, useSearchQuery } from '../hooks';
import type { SearchResult } from '../types';

interface SearchResultsProps {
  onResultClick?: (result: SearchResult) => void;
  className?: string;
  maxResults?: number;
}

export function SearchResults({
  onResultClick,
  className = '',
  maxResults,
}: SearchResultsProps) {
  const results = useSearchResults();
  const query = useSearchQuery();
  const displayResults = maxResults ? results.slice(0, maxResults) : results;

  if (!query) {
    return null;
  }

  if (results.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <p className="text-gray-500 dark:text-gray-400">
          Nenhum resultado encontrado para "{query}"
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="text-sm text-gray-600 dark:text-gray-400 px-2">
        {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
      </div>

      <div className="space-y-1">
        {displayResults.map((result) => (
          <button
            key={result.id}
            onClick={() => onResultClick?.(result)}
            className="w-full p-3 text-left rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-transparent hover:border-gray-300 dark:hover:border-gray-600"
          >
            <div className="flex items-start gap-3">
              {/* Ícone */}
              <div className="flex-shrink-0 mt-1">
                {result.type === 'file' ? (
                  <File className="w-5 h-5 text-blue-500" />
                ) : (
                  <Folder className="w-5 h-5 text-yellow-500" />
                )}
              </div>

              {/* Conteúdo */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                  {result.highlightedName ? (
                    <span
                      dangerouslySetInnerHTML={{
                        __html: result.highlightedName,
                      }}
                    />
                  ) : (
                    result.name
                  )}
                </p>

                {result.path && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {result.path}
                  </p>
                )}

                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                  <span className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                    {result.type === 'file' ? 'Arquivo' : 'Pasta'}
                  </span>
                  {result.updatedAt && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(result.updatedAt).toLocaleDateString('pt-BR')}
                    </div>
                  )}
                  <span>Relevância: {result.relevance}%</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {results.length > displayResults.length && (
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center py-2">
          +{results.length - displayResults.length} resultado{results.length - displayResults.length !== 1 ? 's' : ''} não exibido{results.length - displayResults.length !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}
