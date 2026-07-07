'use client';

/**
 * Componente SearchField
 * 
 * Campo de pesquisa reutilizável com sugestões instantâneas
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Loader } from 'lucide-react';
import { useSearchActions, useSearchResults, useIsSearching } from '../hooks';
import { searchService } from '../services';
import type { SearchResult, SearchOptions } from '../types';

interface SearchFieldProps {
  placeholder?: string;
  onSearch?: (results: SearchResult[]) => void;
  onResultClick?: (result: SearchResult) => void;
  searchOptions?: SearchOptions;
  className?: string;
  showResults?: boolean;
  maxResults?: number;
}

export function SearchField({
  placeholder = 'Pesquisar arquivos e pastas...',
  onSearch,
  onResultClick,
  searchOptions,
  className = '',
  showResults = true,
  maxResults = 10,
}: SearchFieldProps) {
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { setQuery: setStoreQuery, setResults, setSearching } = useSearchActions();
  const results = useSearchResults();
  const isSearching = useIsSearching();

  /**
   * Realizar pesquisa
   */
  const handleSearch = async (searchTerm: string) => {
    setQuery(searchTerm);
    setStoreQuery(searchTerm);

    if (!searchTerm.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setSearching(true);
    try {
      const response = await searchService.search(searchTerm, {
        ...searchOptions,
        maxResults,
      });

      if (response.success && response.data) {
        setResults(response.data);
        setShowDropdown(true);
        onSearch?.(response.data);
      }
    } catch (error) {
      console.error('Erro ao pesquisar:', error);
    } finally {
      setSearching(false);
    }
  };

  /**
   * Limpar pesquisa
   */
  const handleClear = () => {
    setQuery('');
    setStoreQuery('');
    setResults([]);
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  /**
   * Clicar em resultado
   */
  const handleResultClick = (result: SearchResult) => {
    setQuery(result.name);
    setShowDropdown(false);
    onResultClick?.(result);
  };

  /**
   * Fechar dropdown ao clicar fora
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`}>
      {/* Campo de Pesquisa */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query && setShowDropdown(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Dropdown de Resultados */}
      {showResults && showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
        >
          {isSearching ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-5 h-5 text-blue-500 animate-spin" />
            </div>
          ) : results.length > 0 ? (
            <div className="py-1">
              {results.map((result) => (
                <button
                  key={result.id}
                  onClick={() => handleResultClick(result)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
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
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {result.path}
                      </p>
                    )}
                  </div>
                  <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-2 py-1 rounded flex-shrink-0">
                    {result.type === 'file' ? 'Arquivo' : 'Pasta'}
                  </span>
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
              Nenhum resultado encontrado para "{query}"
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
