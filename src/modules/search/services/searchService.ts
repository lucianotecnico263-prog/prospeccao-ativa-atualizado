/**
 * Serviço de Pesquisa Global
 * 
 * Responsável por operações de pesquisa:
 * - Pesquisa instantânea
 * - Busca por nome
 * - Busca por tipo
 * - Busca parcial com destaque
 */

import type {
  SearchResult,
  SearchQuery,
  SearchOptions,
  SearchIndex,
  SearchStats,
  SearchServiceResponse,
} from '../types';
import { delay } from '@/shared/utils';

/**
 * Interface abstrata para índice de pesquisa
 * Permite diferentes implementações (local, backend, Google Drive, etc.)
 */
interface ISearchIndex {
  buildIndex(items: SearchIndex[]): Promise<void>;
  search(query: string, options?: SearchOptions): Promise<SearchResult[]>;
  getStats(): Promise<SearchStats>;
  clear(): Promise<void>;
}

/**
 * Implementação local de índice de pesquisa (mock)
 */
class LocalSearchIndex implements ISearchIndex {
  private index: Map<string, SearchIndex> = new Map();
  private results: SearchResult[] = [];

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Dados de exemplo para demonstração
    const mockItems: SearchIndex[] = [
      {
        id: 'file_1',
        name: 'Relatório Trimestral',
        type: 'file',
        path: '/documentos/relatorios',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'file_2',
        name: 'Planilha de Vendas',
        type: 'file',
        path: '/documentos/vendas',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'folder_1',
        name: 'Documentos',
        type: 'folder',
        path: '/',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'folder_2',
        name: 'Imagens',
        type: 'folder',
        path: '/',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    mockItems.forEach((item) => {
      this.index.set(item.id, item);
    });
  }

  async buildIndex(items: SearchIndex[]): Promise<void> {
    await delay(100);
    this.index.clear();
    items.forEach((item) => {
      this.index.set(item.id, item);
    });
  }

  async search(query: string, options?: SearchOptions): Promise<SearchResult[]> {
    await delay(100);

    if (!query.trim()) {
      return [];
    }

    const searchTerm = options?.caseSensitive
      ? query
      : query.toLowerCase();

    const results: SearchResult[] = [];

    this.index.forEach((item) => {
      const itemName = options?.caseSensitive
        ? item.name
        : item.name.toLowerCase();

      const itemPath = options?.caseSensitive
        ? item.path
        : item.path.toLowerCase();

      let relevance = 0;
      let matchedField: 'name' | 'path' | undefined;

      // Busca por nome
      if (itemName.includes(searchTerm)) {
        relevance = 100;
        matchedField = 'name';

        // Aumentar relevância se for correspondência exata ou no início
        if (itemName === searchTerm) {
          relevance = 100;
        } else if (itemName.startsWith(searchTerm)) {
          relevance = 90;
        } else if (itemName.includes(` ${searchTerm}`)) {
          relevance = 80;
        } else {
          relevance = 60;
        }
      }
      // Busca por caminho
      else if (itemPath.includes(searchTerm)) {
        relevance = 40;
        matchedField = 'path';
      }

      if (relevance > 0) {
        const highlightedName = this.highlightMatch(item.name, searchTerm, options?.caseSensitive);

        results.push({
          id: item.id,
          name: item.name,
          type: item.type,
          path: item.path,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          relevance,
          matchedField,
          highlightedName,
        });
      }
    });

    // Ordenar por relevância
    results.sort((a, b) => b.relevance - a.relevance);

    // Limitar resultados
    const maxResults = options?.maxResults || 50;
    return results.slice(0, maxResults);
  }

  private highlightMatch(
    text: string,
    searchTerm: string,
    caseSensitive?: boolean
  ): string {
    if (!searchTerm) return text;

    const regex = new RegExp(
      `(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`,
      caseSensitive ? 'g' : 'gi'
    );

    return text.replace(regex, '<mark>$1</mark>');
  }

  async getStats(): Promise<SearchStats> {
    await delay(50);
    const items = Array.from(this.index.values());
    return {
      totalItems: items.length,
      totalFiles: items.filter((i) => i.type === 'file').length,
      totalFolders: items.filter((i) => i.type === 'folder').length,
      indexedAt: new Date(),
    };
  }

  async clear(): Promise<void> {
    await delay(50);
    this.index.clear();
  }
}

/**
 * Serviço de Pesquisa Global
 * 
 * Nota: Atualmente usa LocalSearchIndex (mock).
 * Pode ser facilmente estendido para suportar Google Drive.
 */
class SearchService {
  private searchIndex: ISearchIndex;

  constructor(searchIndex?: ISearchIndex) {
    this.searchIndex = searchIndex || new LocalSearchIndex();
  }

  /**
   * Pesquisar
   */
  async search(
    query: string,
    options?: SearchOptions
  ): Promise<SearchServiceResponse<SearchResult[]>> {
    const startTime = Date.now();

    try {
      const results = await this.searchIndex.search(query, options);
      const executionTime = Date.now() - startTime;

      return {
        success: true,
        data: results,
        executionTime,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao pesquisar',
      };
    }
  }

  /**
   * Pesquisa instantânea (sem delay)
   */
  async instantSearch(
    query: string,
    options?: SearchOptions
  ): Promise<SearchServiceResponse<SearchResult[]>> {
    return this.search(query, options);
  }

  /**
   * Construir índice
   */
  async buildIndex(items: SearchIndex[]): Promise<SearchServiceResponse<void>> {
    try {
      await this.searchIndex.buildIndex(items);
      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao construir índice',
      };
    }
  }

  /**
   * Obter estatísticas
   */
  async getStats(): Promise<SearchServiceResponse<SearchStats>> {
    try {
      const stats = await this.searchIndex.getStats();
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
   * Limpar índice
   */
  async clearIndex(): Promise<SearchServiceResponse<void>> {
    try {
      await this.searchIndex.clear();
      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao limpar índice',
      };
    }
  }

  /**
   * Trocar índice de pesquisa (para futuras integrações)
   */
  setSearchIndex(searchIndex: ISearchIndex) {
    this.searchIndex = searchIndex;
  }
}

/**
 * Instância singleton do serviço de pesquisa
 */
export const searchService = new SearchService();

/**
 * Exportar interface para permitir extensões
 */
export type { ISearchIndex };
