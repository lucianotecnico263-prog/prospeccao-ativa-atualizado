/**
 * Serviço de Gerenciamento de Pastas
 * 
 * Responsável por operações com pastas:
 * - Criar
 * - Renomear
 * - Excluir
 * - Mover
 * - Listar hierarquia
 * 
 * REFATORADO para usar Storage Layer
 */

import type { Folder } from '@/shared/types';
import type {
  FolderHierarchy,
  CreateFolderRequest,
  RenameFolderRequest,
  MoveFolderRequest,
  DeleteFolderRequest,
  FileServiceResponse,
} from '../types';
import { storageService } from '@/lib/storage';

/**
 * Serviço de Gerenciamento de Pastas
 * 
 * Agora utiliza a Storage Layer para todas as operações
 */
class FolderService {

  /**
   * Criar nova pasta
   */
  async createFolder(
    request: CreateFolderRequest
  ): Promise<FileServiceResponse<Folder>> {
    try {
      const response = await storageService.createFolder(request.name, request.parentId);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao criar pasta',
        };
      }

      const metadata = response.data!;
      const folder: Folder = {
        id: metadata.id,
        name: metadata.name,
        ownerId: 'current-user',
        parentId: metadata.parentId || null,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
      };

      return {
        success: true,
        data: folder,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao criar pasta',
      };
    }
  }

  /**
   * Obter pasta por ID
   */
  async getFolder(folderId: string): Promise<FileServiceResponse<Folder>> {
    try {
      const response = await storageService.getMetadata(folderId);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Pasta não encontrada',
        };
      }

      const metadata = response.data!;
      const folder: Folder = {
        id: metadata.id,
        name: metadata.name,
        ownerId: 'current-user',
        parentId: metadata.parentId || null,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
      };

      return {
        success: true,
        data: folder,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter pasta',
      };
    }
  }

  /**
   * Listar pastas filhas de uma pasta
   */
  async listChildFolders(
    parentId: string | null = null
  ): Promise<FileServiceResponse<Folder[]>> {
    try {
      const response = await storageService.listFolder(parentId || 'root');
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao listar pastas',
        };
      }

      const folders = response.data!.items
        .filter((item) => item.type === 'folder')
        .map((metadata) => ({
          id: metadata.id,
          name: metadata.name,
          ownerId: 'current-user',
          parentId: metadata.parentId || null,
          createdAt: metadata.createdAt,
          updatedAt: metadata.updatedAt,
        }));

      return {
        success: true,
        data: folders,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar pastas',
      };
    }
  }

  /**
   * Obter hierarquia completa de pastas
   */
  async getFolderHierarchy(
    folderId: string | null = null
  ): Promise<FileServiceResponse<FolderHierarchy[]>> {
    try {
      const response = await storageService.listFolder(folderId || 'root');
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao obter hierarquia',
        };
      }

      const hierarchies: FolderHierarchy[] = [];
      
      for (const metadata of response.data!.items) {
        if (metadata.type === 'folder') {
          const children = await this.getFolderHierarchy(metadata.id);
          hierarchies.push({
            id: metadata.id,
            name: metadata.name,
            ownerId: 'current-user',
            parentId: metadata.parentId || null,
            createdAt: metadata.createdAt,
            updatedAt: metadata.updatedAt,
            children: children.data || [],
          });
        }
      }

      return {
        success: true,
        data: hierarchies,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter hierarquia',
      };
    }
  }

  /**
   * Renomear pasta
   */
  async renameFolder(
    request: RenameFolderRequest
  ): Promise<FileServiceResponse<Folder>> {
    try {
      const response = await storageService.renameFile(request.folderId, request.newName);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao renomear pasta',
        };
      }

      const metadata = response.data!;
      const folder: Folder = {
        id: metadata.id,
        name: metadata.name,
        ownerId: 'current-user',
        parentId: metadata.parentId || null,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
      };

      return {
        success: true,
        data: folder,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao renomear pasta',
      };
    }
  }

  /**
   * Mover pasta para outra pasta
   */
  async moveFolder(
    request: MoveFolderRequest
  ): Promise<FileServiceResponse<Folder>> {
    try {
      // Validar que não está movendo para dentro de si mesma
      if (request.newParentId === request.folderId) {
        return {
          success: false,
          error: 'Não é possível mover uma pasta para dentro de si mesma',
        };
      }

      const response = await storageService.moveFile(request.folderId, request.newParentId || 'root');
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao mover pasta',
        };
      }

      const metadata = response.data!;
      const folder: Folder = {
        id: metadata.id,
        name: metadata.name,
        ownerId: 'current-user',
        parentId: metadata.parentId || null,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
      };

      return {
        success: true,
        data: folder,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao mover pasta',
      };
    }
  }

  /**
   * Deletar pasta
   */
  async deleteFolder(
    request: DeleteFolderRequest
  ): Promise<FileServiceResponse<void>> {
    try {
      const response = await storageService.deleteFolder(request.folderId, request.recursive);
      
      if (!response.success) {
        return {
          success: false,
          error: response.error || 'Erro ao deletar pasta',
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao deletar pasta',
      };
    }
  }

  /**
   * Obter caminho completo de uma pasta
   */
  async getFolderPath(folderId: string): Promise<FileServiceResponse<string>> {
    try {
      const path: string[] = [];
      let currentId: string | null = folderId;

      while (currentId && currentId !== 'root') {
        const response = await storageService.getMetadata(currentId);
        if (!response.success) break;
        
        const metadata = response.data!;
        path.unshift(metadata.name);
        currentId = metadata.parentId || null;
      }

      return {
        success: true,
        data: '/' + path.join('/'),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter caminho',
      };
    }
  }
}

/**
 * Instância singleton do serviço de pastas
 */
export const folderService = new FolderService();
