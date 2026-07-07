/**
 * Interface Pública do Módulo Favorites
 * 
 * Este arquivo define o contrato público do módulo Favorites.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

// Tipos
export type {
  Favorite,
  FavoriteItem,
  FavoriteStats,
  FavoriteStoreState,
  FavoriteStoreActions,
  FavoriteServiceResponse,
} from './types';

// Hooks
export {
  useFavoriteStore,
  useFavorites,
  useIsFavorite,
  useFavoriteActions,
} from './hooks';

// Serviços
export {
  favoriteService,
} from './services';

export type { IFavoriteRepository } from './services';

// Componentes
export {
  FavoriteButton,
  FavoritesList,
} from './components';
