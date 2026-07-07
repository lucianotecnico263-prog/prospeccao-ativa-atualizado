/**
 * Tipos específicos do módulo Search
 * Estes tipos estendem e complementam os tipos compartilhados
 */

// ============================================
// Search Types
// ============================================

export interface SearchResult {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path?: string;
  size?: number;
  createdAt: Date;
  updatedAt: Date;
  relevance: number; // 0-100
  matchedField?: 'name' | 'path';
  highlightedName?: string;
}

export interface SearchQuery {
  term: string;
  filters?: {
    type?: 'file' | 'folder';
    dateFrom?: Date;
    dateTo?: Date;
  };
}

export interface SearchOptions {
  caseSensitive?: boolean;
  exactMatch?: boolean;
  includeHidden?: boolean;
  maxResults?: number;
}

export interface SearchIndex {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Search Store Types
// ============================================

export interface SearchStoreState {
  query: string;
  results: SearchResult[];
  isSearching: boolean;
  error: string | null;
  lastSearchTime?: number;
}

export interface SearchStoreActions {
  setQuery: (query: string) => void;
  setResults: (results: SearchResult[]) => void;
  addResult: (result: SearchResult) => void;
  clearResults: () => void;
  setSearching: (searching: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

// ============================================
// Search Service Response Types
// ============================================

export interface SearchServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  executionTime?: number;
}

// ============================================
// Search Statistics
// ============================================

export interface SearchStats {
  totalItems: number;
  totalFiles: number;
  totalFolders: number;
  indexedAt: Date;
}
