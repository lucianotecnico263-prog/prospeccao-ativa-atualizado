/**
 * StorageService
 * 
 * Serviço centralizado para operações de armazenamento
 * Fornece uma interface unificada para todos os módulos
 */

import type {
  FileMetadata,
  FilePermission,
  UploadOptions,
  DownloadOptions,
  ListOptions,
  ListResult,
  SearchOptions,
  SearchResult,
  StorageServiceResponse,
  BatchCopyOptions,
} from './types';
import { getStorageProvider } from './StorageFactory';
import { logger, Errors } from '@/shared/utils';

class StorageService {
  /**
   * Upload de arquivo único
   */
  async uploadFile(
    file: File,
    options?: UploadOptions
  ): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      logger.info(`Iniciando upload de arquivo: ${file.name}`, 'StorageService');
      const provider = getStorageProvider();
      const data = await provider.uploadFile(file, options);
      
      logger.info(`Upload concluído: ${file.name} (ID: ${data.id})`, 'StorageService');
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Erro ao fazer upload';
      logger.error(`Falha no upload de ${file.name}: ${errMsg}`, 'StorageService', error);
      
      return {
        success: false,
        error: errMsg,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Upload de múltiplos arquivos
   */
  async uploadFiles(
    files: File[],
    options?: UploadOptions
  ): Promise<StorageServiceResponse<FileMetadata[]>> {
    try {
      logger.info(`Iniciando upload de ${files.length} arquivos`, 'StorageService');
      const provider = getStorageProvider();
      const data = await provider.uploadFiles(files, options);
      logger.info(`Upload de ${files.length} arquivos concluído`, 'StorageService');
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Erro ao fazer upload';
      logger.error(`Falha no upload múltiplo: ${errMsg}`, 'StorageService', error);
      return {
        success: false,
        error: errMsg,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Download de arquivo
   */
  async downloadFile(
    fileId: string,
    options?: DownloadOptions
  ): Promise<StorageServiceResponse<Blob>> {
    try {
      logger.info(`Iniciando download do arquivo: ${fileId}`, 'StorageService');
      const provider = getStorageProvider();
      const data = await provider.downloadFile(fileId, options);
      logger.info(`Download concluído: ${fileId}`, 'StorageService');
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Erro ao fazer download';
      logger.error(`Falha no download do arquivo ${fileId}: ${errMsg}`, 'StorageService', error);
      return {
        success: false,
        error: errMsg,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Deletar arquivo
   */
  async deleteFile(
    fileId: string,
    permanent?: boolean
  ): Promise<StorageServiceResponse<void>> {
    try {
      logger.info(`Deletando arquivo: ${fileId} (Permanente: ${!!permanent})`, 'StorageService');
      const provider = getStorageProvider();
      await provider.deleteFile(fileId, permanent);
      
      logger.info(`Arquivo deletado com sucesso: ${fileId}`, 'StorageService');
      return {
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Erro ao deletar arquivo';
      logger.error(`Falha ao deletar arquivo ${fileId}: ${errMsg}`, 'StorageService', error);
      
      return {
        success: false,
        error: errMsg,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Deletar múltiplos arquivos
   */
  async deleteFiles(
    fileIds: string[],
    permanent?: boolean
  ): Promise<StorageServiceResponse<void>> {
    try {
      const provider = getStorageProvider();
      await provider.deleteFiles(fileIds, permanent);
      return {
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao deletar arquivos',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Renomear arquivo
   */
  async renameFile(
    fileId: string,
    newName: string
  ): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.renameFile(fileId, newName);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao renomear arquivo',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Criar pasta
   */
  async createFolder(
    name: string,
    parentId?: string
  ): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.createFolder(name, parentId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao criar pasta',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Deletar pasta
   */
  async deleteFolder(
    folderId: string,
    recursive?: boolean
  ): Promise<StorageServiceResponse<void>> {
    try {
      const provider = getStorageProvider();
      await provider.deleteFolder(folderId, recursive);
      return {
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao deletar pasta',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Mover arquivo
   */
  async moveFile(
    fileId: string,
    newParentId: string
  ): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.moveFile(fileId, newParentId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao mover arquivo',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Mover múltiplos arquivos
   */
  async moveFiles(
    fileIds: string[],
    newParentId: string
  ): Promise<StorageServiceResponse<FileMetadata[]>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.moveFiles(fileIds, newParentId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao mover arquivos',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Copiar arquivo
   */
  async copyFile(
    fileId: string,
    destinationParentId: string,
    newName?: string
  ): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.copyFile(fileId, destinationParentId, newName);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao copiar arquivo',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Copiar múltiplos arquivos
   */
  async copyFiles(
    options: BatchCopyOptions[]
  ): Promise<StorageServiceResponse<FileMetadata[]>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.copyFiles(options);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao copiar arquivos',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Obter metadados
   */
  async getMetadata(fileId: string): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.getMetadata(fileId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter metadados',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Atualizar metadados
   */
  async updateMetadata(
    fileId: string,
    metadata: Partial<FileMetadata>
  ): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.updateMetadata(fileId, metadata);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao atualizar metadados',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Listar arquivos
   */
  async listFiles(options?: ListOptions): Promise<StorageServiceResponse<ListResult>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.listFiles(options);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar arquivos',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Listar pasta
   */
  async listFolder(
    folderId: string,
    options?: ListOptions
  ): Promise<StorageServiceResponse<ListResult>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.listFolder(folderId, options);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar pasta',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Pesquisar
   */
  async search(options: SearchOptions): Promise<StorageServiceResponse<SearchResult>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.search(options);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao pesquisar',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Marcar como favorito
   */
  async starFile(fileId: string): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.starFile(fileId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao marcar como favorito',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Desmarcar como favorito
   */
  async unstarFile(fileId: string): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.unstarFile(fileId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao desmarcar como favorito',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Listar favoritos
   */
  async listStarred(options?: ListOptions): Promise<StorageServiceResponse<ListResult>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.listStarred(options);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar favoritos',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Obter permissões
   */
  /**
   * Obter o provedor atual (uso interno do backend)
   */
  getProvider() {
    return getStorageProvider();
  }

  async getPermissions(fileId: string): Promise<StorageServiceResponse<FilePermission[]>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.getPermissions(fileId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter permissões',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Adicionar permissão
   */
  async addPermission(
    fileId: string,
    permission: Omit<FilePermission, 'id'>
  ): Promise<StorageServiceResponse<FilePermission>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.addPermission(fileId, permission);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao adicionar permissão',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Remover permissão
   */
  async removePermission(
    fileId: string,
    permissionId: string
  ): Promise<StorageServiceResponse<void>> {
    try {
      const provider = getStorageProvider();
      await provider.removePermission(fileId, permissionId);
      return {
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao remover permissão',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Atualizar permissão
   */
  async updatePermission(
    fileId: string,
    permissionId: string,
    permission: Partial<FilePermission>
  ): Promise<StorageServiceResponse<FilePermission>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.updatePermission(fileId, permissionId, permission);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao atualizar permissão',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Listar lixeira
   */
  async listTrashed(options?: ListOptions): Promise<StorageServiceResponse<ListResult>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.listTrashed(options);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar lixeira',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Restaurar arquivo
   */
  async restoreFile(fileId: string): Promise<StorageServiceResponse<FileMetadata>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.restoreFile(fileId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao restaurar arquivo',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Esvaziar lixeira
   */
  async emptyTrash(): Promise<StorageServiceResponse<void>> {
    try {
      const provider = getStorageProvider();
      await provider.emptyTrash();
      return {
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao esvaziar lixeira',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Obter URL para streaming de vídeo
   */
  getStreamUrl(fileId: string): string {
    const provider = getStorageProvider();
    return provider.getStreamUrl(fileId);
  }

  /**
   * Obter link para visualização no navegador (Workspace)
   */
  async getWebViewLink(fileId: string): Promise<StorageServiceResponse<string>> {
    try {
      const provider = getStorageProvider();
      const data = await provider.getWebViewLink(fileId);
      return {
        success: true,
        data,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter link de visualização',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Obter URL para preview de arquivo
   */
  getPreviewUrl(fileId: string): string {
    const provider = getStorageProvider();
    return provider.getPreviewUrl(fileId);
  }
}

/**
 * Instância singleton do serviço de armazenamento
 */
export const storageService = new StorageService();
