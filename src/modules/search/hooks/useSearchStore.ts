'use client';

/**
 * Hook useSearchStore
 * 
 * Gerencia o estado de pesquisa usando Zustand
 */

import { create } from 'zustand';
import type {
  SearchResult,
  SearchStoreState,
  SearchStoreActions,
} from '../types';

type SearchStore = SearchStoreState & SearchStoreActions;

export const useSearchStore = create<SearchStore>((set) => ({
  // Estado inicial
  query: '',
  results: [],
  isSearching: false,
  error: null,

  // Ações
  setQuery: (query) =>
    set({
      query,
    }),

  setResults: (results) =>
    set({
      results,
    }),

  addResult: (result) =>
    set((state) => ({
      results: [...state.results, result],
    })),

  clearResults: () =>
    set({
      results: [],
    }),

  setSearching: (searching) =>
    set({
      isSearching: searching,
    }),

  setError: (error) =>
    set({
      error,
    }),

  reset: () =>
    set({
      query: '',
      results: [],
      isSearching: false,
      error: null,
    }),
}));

/**
 * Hook para obter query de pesquisa
 */
export function useSearchQuery() {
  return useSearchStore((state) => state.query);
}

/**
 * Hook para obter resultados de pesquisa
 */
export function useSearchResults() {
  return useSearchStore((state) => state.results);
}

/**
 * Hook para verificar se está pesquisando
 */
export function useIsSearching() {
  return useSearchStore((state) => state.isSearching);
}

/**
 * Hook para obter ações de pesquisa
 */
export function useSearchActions() {
  return useSearchStore((state) => ({
    setQuery: state.setQuery,
    setResults: state.setResults,
    addResult: state.addResult,
    clearResults: state.clearResults,
    setSearching: state.setSearching,
    setError: state.setError,
    reset: state.reset,
  }));
}
