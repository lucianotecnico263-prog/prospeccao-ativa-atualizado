/**
 * Serviço de Favoritos
 * 
 * Responsável por operações com favoritos:
 * - Adicionar favorito
 * - Remover favorito
 * - Listar favoritos
 * - Verificar se é favorito
 */

import type {
  Favorite,
  FavoriteItem,
  FavoriteStats,
  FavoriteServiceResponse,
} from '../types';
import { delay } from '@/shared/utils';

/**
 * Interface abstrata para repositório de favoritos
 * Permite diferentes implementações (local, backend, Google Drive, etc.)
 */
interface IFavoriteRepository {
  addFavorite(favorite: Favorite): Promise<Favorite>;
  removeFavorite(itemId: string): Promise<void>;
  getFavorites(): Promise<Favorite[]>;
  isFavorite(itemId: string): Promise<boolean>;
  getFavoriteStats(): Promise<FavoriteStats>;
}

/**
 * Implementação local de repositório de favoritos (mock)
 */
class LocalFavoriteRepository implements IFavoriteRepository {
  private favorites: Map<string, Favorite> = new Map();

  async addFavorite(favorite: Favorite): Promise<Favorite> {
    await delay(50);
    this.favorites.set(favorite.itemId, favorite);
    return favorite;
  }

  async removeFavorite(itemId: string): Promise<void> {
    await delay(50);
    this.favorites.delete(itemId);
  }

  async getFavorites(): Promise<Favorite[]> {
    await delay(100);
    return Array.from(this.favorites.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async isFavorite(itemId: string): Promise<boolean> {
    await delay(10);
    return this.favorites.has(itemId);
  }

  async getFavoriteStats(): Promise<FavoriteStats> {
    await delay(50);
    const favorites = Array.from(this.favorites.values());
    return {
      totalFavorites: favorites.length,
      favoriteFiles: favorites.filter((f) => f.itemType === 'file').length,
      favoriteFolders: favorites.filter((f) => f.itemType === 'folder').length,
    };
  }
}

/**
 * Serviço de Favoritos
 * 
 * Nota: Atualmente usa LocalFavoriteRepository (mock).
 * Pode ser facilmente estendido para suportar persistência real.
 */
class FavoriteService {
  private repository: IFavoriteRepository;

  constructor(repository?: IFavoriteRepository) {
    this.repository = repository || new LocalFavoriteRepository();
  }

  /**
   * Adicionar favorito
   */
  async addFavorite(
    itemId: string,
    itemType: 'file' | 'folder',
    itemName: string,
    itemPath?: string
  ): Promise<FavoriteServiceResponse<Favorite>> {
    try {
      const favorite: Favorite = {
        id: `fav_${itemId}_${Date.now()}`,
        itemId,
        itemType,
        itemName,
        itemPath,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await this.repository.addFavorite(favorite);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao adicionar favorito',
      };
    }
  }

  /**
   * Remover favorito
   */
  async removeFavorite(itemId: string): Promise<FavoriteServiceResponse<void>> {
    try {
      await this.repository.removeFavorite(itemId);
      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao remover favorito',
      };
    }
  }

  /**
   * Obter todos os favoritos
   */
  async getFavorites(): Promise<FavoriteServiceResponse<Favorite[]>> {
    try {
      const favorites = await this.repository.getFavorites();
      return {
        success: true,
        data: favorites,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter favoritos',
      };
    }
  }

  /**
   * Verificar se é favorito
   */
  async isFavorite(itemId: string): Promise<FavoriteServiceResponse<boolean>> {
    try {
      const isFav = await this.repository.isFavorite(itemId);
      return {
        success: true,
        data: isFav,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao verificar favorito',
      };
    }
  }

  /**
   * Obter estatísticas de favoritos
   */
  async getFavoriteStats(): Promise<FavoriteServiceResponse<FavoriteStats>> {
    try {
      const stats = await this.repository.getFavoriteStats();
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter estatísticas',
      };
    }
  }

  /**
   * Trocar repositório (para futuras integrações)
   */
  setRepository(repository: IFavoriteRepository) {
    this.repository = repository;
  }
}

/**
 * Instância singleton do serviço de favoritos
 */
export const favoriteService = new FavoriteService();

/**
 * Exportar interface para permitir extensões
 */
export type { IFavoriteRepository };
