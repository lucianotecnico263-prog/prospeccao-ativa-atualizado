/**
 * Serviço de Gerenciamento de Arquivos
 * 
 * Responsável por operações com arquivos:
 * - Upload
 * - Download
 * - Exclusão
 * - Renomeação
 * - Movimentação
 * 
 * REFATORADO para usar Storage Layer
 */

import type {
  File,
  FileSystemItem,
  ApiResponse,
  PaginatedResponse,
} from '@/shared/types';
import type {
  UploadRequest,
  UploadResponse,
  MultipleUploadResponse,
  RenameFileRequest,
  MoveFileRequest,
  DeleteFileRequest,
  FileListItem,
  FileListOptions,
  FileServiceResponse,
} from '../types';
import { storageService } from '@/lib/storage';
import type { FileMetadata } from '@/lib/storage/types';
import { logger, ResponseUtils, Errors } from '@/shared/utils';

/**
 * Serviço de Gerenciamento de Arquivos
 * 
 * Agora utiliza a Storage Layer para todas as operações
 */
class FileService {
  /**
   * Upload de um arquivo individual
   */
  async uploadFile(request: UploadRequest): Promise<FileServiceResponse<UploadResponse>> {
    try {
      const { file, folderId, onProgress } = request;
      logger.info(`FileService: Iniciando upload de ${file.name}`);
      
      // No frontend, 'file' é o objeto File do browser (Blob)
      // O tipo 'File' do nosso sistema é o metadado
      const response = await storageService.uploadFile(file as any, {
        parentId: folderId,
        name: file.name,
        onProgress: (progress) => {
          onProgress?.({
            fileId: file.id || file.name,
            fileName: file.name,
            progress: progress.percentage,
            status: 'uploading',
            uploadedBytes: progress.loaded,
            totalBytes: progress.total,
          });
        },
      });
      
      if (!response.success) {
        logger.error(`FileService: Falha no upload de ${file.name}: ${response.error}`);
        return {
          success: false,
          error: response.error || 'Erro ao fazer upload',
        };
      }

      const metadata = response.data!;
      return {
        success: true,
        data: {
          success: true,
          fileId: metadata.id,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao fazer upload',
      };
    }
  }

  /**
   * Upload de múltiplos arquivos
   */
  async uploadMultipleFiles(
    files: File[]
  ): Promise<FileServiceResponse<MultipleUploadResponse>> {
    try {
      const response = await storageService.uploadFiles(files);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao fazer upload',
        };
      }

      const uploadedFiles = response.data!.map((metadata) => ({
        id: metadata.id,
        name: metadata.name,
        size: metadata.size,
        type: metadata.type,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
      }));

      return {
        success: true,
        data: {
          files: uploadedFiles,
          totalSize: uploadedFiles.reduce((sum, f) => sum + f.size, 0),
          count: uploadedFiles.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao fazer upload',
      };
    }
  }

  /**
   * Download de arquivo
   */
  async downloadFile(fileId: string): Promise<FileServiceResponse<Blob>> {
    try {
      const response = await storageService.downloadFile(fileId);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao fazer download',
        };
      }

      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao fazer download',
      };
    }
  }

  /**
   * Deletar arquivo
   */
  async deleteFile(fileId: string): Promise<FileServiceResponse<void>> {
    try {
      const response = await storageService.deleteFile(fileId, false);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao deletar arquivo',
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao deletar arquivo',
      };
    }
  }

  /**
   * Deletar múltiplos arquivos
   */
  async deleteMultipleFiles(fileIds: string[]): Promise<FileServiceResponse<void>> {
    try {
      const response = await storageService.deleteFiles(fileIds, false);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao deletar arquivos',
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao deletar arquivos',
      };
    }
  }

  /**
   * Renomear arquivo
   */
  async renameFile(
    fileId: string,
    newName: string
  ): Promise<FileServiceResponse<FileListItem>> {
    try {
      const response = await storageService.renameFile(fileId, newName);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao renomear arquivo',
        };
      }

      const metadata = response.data!;
      return {
        success: true,
        data: {
          id: metadata.id,
          name: metadata.name,
          type: metadata.type,
          size: metadata.size,
          createdAt: metadata.createdAt,
          updatedAt: metadata.updatedAt,
          parentId: metadata.parentId,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao renomear arquivo',
      };
    }
  }

  /**
   * Mover arquivo
   */
  async moveFile(
    fileId: string,
    newParentId: string
  ): Promise<FileServiceResponse<FileListItem>> {
    try {
      const response = await storageService.moveFile(fileId, newParentId);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao mover arquivo',
        };
      }

      const metadata = response.data!;
      return {
        success: true,
        data: {
          id: metadata.id,
          name: metadata.name,
          type: metadata.type,
          size: metadata.size,
          createdAt: metadata.createdAt,
          updatedAt: metadata.updatedAt,
          parentId: metadata.parentId,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao mover arquivo',
      };
    }
  }

  /**
   * Listar arquivos de uma pasta
   */
  async listFiles(
    folderId?: string,
    options?: FileListOptions
  ): Promise<FileServiceResponse<FileListItem[]>> {
    try {
      const response = await storageService.listFolder(folderId || 'root', {
        parentId: folderId || 'root',
        pageSize: options?.limit,
        pageToken: options?.offset?.toString(),
      });
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao listar arquivos',
        };
      }

      const items = response.data!.items.map((metadata) => ({
        id: metadata.id,
        name: metadata.name,
        type: metadata.type,
        size: metadata.size,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
        parentId: metadata.parentId,
      }));

      return {
        success: true,
        data: items,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar arquivos',
      };
    }
  }

  /**
   * Obter metadados de arquivo
   */
  async getFileMetadata(fileId: string): Promise<FileServiceResponse<FileListItem>> {
    try {
      const response = await storageService.getMetadata(fileId);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao obter metadados',
        };
      }

      const metadata = response.data!;
      return {
        success: true,
        data: {
          id: metadata.id,
          name: metadata.name,
          type: metadata.type,
          size: metadata.size,
          createdAt: metadata.createdAt,
          updatedAt: metadata.updatedAt,
          parentId: metadata.parentId,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter metadados',
      };
    }
  }
}

/**
 * Instância singleton do serviço de arquivos
 */
export const fileService = new FileService();
