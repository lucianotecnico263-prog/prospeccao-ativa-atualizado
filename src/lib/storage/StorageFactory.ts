/**
 * StorageFactory
 * 
 * Factory para criar e gerenciar instâncias de Storage Providers
 * Implementa o padrão Factory e Singleton
 */

import type { IStorageProvider } from './types';
import { StorageProviderType } from './types';
import { LocalStorageProvider } from './providers/LocalStorageProvider';

import { GoogleDriveProvider } from './providers/google-drive/GoogleDriveProvider';
import type { GoogleDriveConfig } from './providers/google-drive/types';

class StorageFactory {
  private static instance: StorageFactory;
  private providers: Map<StorageProviderType, IStorageProvider> = new Map();
  private currentProvider: IStorageProvider;

  private constructor() {
    // Inicializar com LocalStorageProvider por padrão
    const localProvider = new LocalStorageProvider();
    this.providers.set(StorageProviderType.LOCAL, localProvider);
    this.currentProvider = localProvider;
  }

  /**
   * Obter instância singleton da factory
   */
  static getInstance(): StorageFactory {
    if (!StorageFactory.instance) {
      StorageFactory.instance = new StorageFactory();
    }
    return StorageFactory.instance;
  }

  /**
   * Criar ou obter um provider
   */
  getProvider(type: StorageProviderType, config?: unknown): IStorageProvider {
    // Se já existe, retornar
    if (this.providers.has(type)) {
      return this.providers.get(type)!;
    }

    // Criar novo provider
    let provider: IStorageProvider;

    switch (type) {
      case StorageProviderType.LOCAL:
        provider = new LocalStorageProvider();
        break;

      case StorageProviderType.GOOGLE_DRIVE:
        provider = new GoogleDriveProvider(config as GoogleDriveConfig);
        break;

      case StorageProviderType.ONEDRIVE:
      case StorageProviderType.DROPBOX:
      case StorageProviderType.S3:
        throw new Error(`Provider ${type} não está implementado ainda`);

      default:
        throw new Error(`Provider desconhecido: ${type}`);
    }

    this.providers.set(type, provider);
    return provider;
  }

  /**
   * Definir o provider atual
   */
  setCurrentProvider(type: StorageProviderType, config?: unknown): IStorageProvider {
    const provider = this.getProvider(type, config);
    this.currentProvider = provider;
    return provider;
  }

  /**
   * Obter o provider atual
   */
  getCurrentProvider(): IStorageProvider {
    return this.currentProvider;
  }

  /**
   * Registrar um provider customizado
   */
  registerProvider(type: StorageProviderType, provider: IStorageProvider): void {
    this.providers.set(type, provider);
  }

  /**
   * Listar todos os providers registrados
   */
  listProviders(): StorageProviderType[] {
    return Array.from(this.providers.keys());
  }

  /**
   * Remover um provider
   */
  removeProvider(type: StorageProviderType): void {
    if (this.currentProvider.getProviderType() === type) {
      throw new Error('Não é possível remover o provider atual');
    }
    this.providers.delete(type);
  }

  /**
   * Limpar todos os providers (exceto o local)
   */
  clear(): void {
    const localProvider = this.providers.get(StorageProviderType.LOCAL);
    this.providers.clear();
    if (localProvider) {
      this.providers.set(StorageProviderType.LOCAL, localProvider);
      this.currentProvider = localProvider;
    }
  }
}

/**
 * Instância singleton da factory
 */
export const storageFactory = StorageFactory.getInstance();

/**
 * Função helper para obter o provider atual
 */
export function getStorageProvider(): IStorageProvider {
  return storageFactory.getCurrentProvider();
}

/**
 * Função helper para trocar de provider
 */
export function setStorageProvider(
  type: StorageProviderType,
  config?: unknown
): IStorageProvider {
  return storageFactory.setCurrentProvider(type, config);
}
