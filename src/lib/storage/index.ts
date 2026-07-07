/**
 * Índice da Storage Layer
 * 
 * Exporta a interface pública da camada de armazenamento
 */

// Tipos
export type {
  IStorageProvider,
  FileMetadata,
  FilePermission,
  UploadOptions,
  DownloadOptions,
  ListOptions,
  ListResult,
  SearchOptions,
  SearchResult,
  UploadProgress,
  DownloadProgress,
  BatchCopyOptions,
  BatchMoveOptions,
  BatchDeleteOptions,
  StorageServiceResponse,
} from './types';

export {
  StorageProviderType,
  FileType,
} from './types';

// Providers
export {
  LocalStorageProvider,
  GoogleDriveProvider,
} from './providers';

// Factory
export {
  storageFactory,
  getStorageProvider,
  setStorageProvider,
} from './StorageFactory';

// Service
export {
  storageService,
} from './StorageService';
