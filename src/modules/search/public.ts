/**
 * Interface Pública do Módulo Search
 * 
 * Este arquivo define o contrato público do módulo Search.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

// Tipos do módulo
export type {
  SearchResult,
  SearchQuery,
  SearchOptions,
  SearchIndex,
  SearchStoreState,
  SearchStoreActions,
  SearchServiceResponse,
  SearchStats,
} from './types';

// Tipos compartilhados
export type { SearchQuery as SharedSearchQuery } from '@/shared/types';

// Hooks
export {
  useSearchStore,
  useSearchQuery,
  useSearchResults,
  useIsSearching,
  useSearchActions,
} from './hooks';

// Serviços
export {
  searchService,
} from './services';

export type { ISearchIndex } from './services';

// Componentes
export {
  SearchField,
  SearchResults,
} from './components';
