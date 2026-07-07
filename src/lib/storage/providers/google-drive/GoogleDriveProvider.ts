/**
 * GoogleDriveProvider
 * 
 * Implementação real de integração com Google Drive API v3.
 * Suporta autenticação centralizada via Service Account ou OAuth2.
 * Integrado com a infraestrutura de logs e erros padronizada.
 */

import type {
  IStorageProvider,
  FileMetadata,
  FilePermission,
  StorageProviderType,
  UploadOptions,
  DownloadOptions,
  ListOptions,
  ListResult,
  SearchOptions,
  SearchResult,
  BatchCopyOptions,
} from '../../types';
import { StorageProviderType as StorageProviderTypeEnum, FileType } from '../../types';
import { GoogleDriveClient } from './client';
import {
  mapGoogleDriveFileToFileMetadata,
  mapFileRoleToGoogleDriveRole,
  buildGoogleDriveSearchQuery,
  getDefaultGoogleDriveFields,
} from './mapper';
import type { GoogleDriveConfig, GoogleDriveFile, GoogleDriveListResponse } from './types';
import { logger } from '@/shared/utils/logger';
import { AppError } from '@/shared/utils/errors';

export class GoogleDriveProvider implements IStorageProvider {
  private client: GoogleDriveClient;
  private rootFolderId = 'root';

  constructor(config: GoogleDriveConfig) {
    this.client = new GoogleDriveClient(config);
    logger.info('GoogleDriveProvider inicializado', { 
      useServiceAccount: config.useServiceAccount 
    });
  }

  getProviderType(): StorageProviderType {
    return StorageProviderTypeEnum.GOOGLE_DRIVE;
  }

  async isConnected(): Promise<boolean> {
    try {
      return await this.client.validateConnection();
    } catch (error) {
      return false;
    }
  }

  /**
   * Conectar ao Google Drive
   */
  async connect(accessToken: string, expiresAt?: number): Promise<void> {
    this.client.setAccessToken(accessToken, expiresAt);
    logger.info('Conexão estabelecida com Google Drive via token manual');
  }

  /**
   * Desconectar do Google Drive
   */
  async disconnect(): Promise<void> {
    this.client.setAccessToken('');
    logger.info('Desconectado do Google Drive');
  }

  // ============================================
  // Upload (Implementação Básica para Sprint 15)
  // ============================================

  async uploadFile(file: File | Blob, options?: UploadOptions): Promise<FileMetadata> {
    const fileName = options?.name || (file as File).name || 'unnamed_file';
    logger.info(`Iniciando upload de arquivo: ${fileName}`);
    
    const fileId = await this.client.uploadFile(
      file,
      fileName,
      options?.parentId,
      (progress) => {
        const fileSize = file.size;
        options?.onProgress?.({
          loaded: (fileSize * progress) / 100,
          total: fileSize,
          percentage: progress,
        });
      }
    );

    return this.getMetadata(fileId);
  }

  async uploadFiles(files: File[], options?: UploadOptions): Promise<FileMetadata[]> {
    const results: FileMetadata[] = [];
    for (const file of files) {
      const result = await this.uploadFile(file, options);
      results.push(result);
    }
    return results;
  }

  // ============================================
  // Download
  // ============================================

  async downloadFile(fileId: string, options?: DownloadOptions): Promise<Blob> {
    logger.info(`Iniciando download do arquivo: ${fileId}`);
    
    const blob = await this.client.downloadFile(fileId);

    if (options?.onProgress) {
      options.onProgress({
        loaded: blob.size,
        total: blob.size,
        percentage: 100,
      });
    }

    return blob;
  }

  // ============================================
  // Delete
  // ============================================

  async deleteFile(fileId: string, permanent?: boolean): Promise<void> {
    logger.info(`Deletando arquivo: ${fileId}`, { permanent });
    if (permanent) {
      await this.client.request(`/files/${fileId}`, {
        method: 'DELETE',
      });
    } else {
      await this.client.request(`/files/${fileId}`, {
        method: 'PATCH',
        body: JSON.stringify({ trashed: true }),
      });
    }
  }

  async deleteFiles(fileIds: string[], permanent?: boolean): Promise<void> {
    for (const fileId of fileIds) {
      await this.deleteFile(fileId, permanent);
    }
  }

  // ============================================
  // Rename
  // ============================================

  async renameFile(fileId: string, newName: string): Promise<FileMetadata> {
    logger.info(`Renomeando arquivo: ${fileId} para ${newName}`);
    await this.client.request(`/files/${fileId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: newName }),
    });

    return this.getMetadata(fileId);
  }

  // ============================================
  // Folder Operations
  // ============================================

  async createFolder(name: string, parentId?: string): Promise<FileMetadata> {
    logger.info(`Criando pasta: ${name}`, { parentId });
    const metadata = {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId || this.rootFolderId],
    };

    const response = await this.client.request<GoogleDriveFile>('/files?fields=' + getDefaultGoogleDriveFields(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metadata),
    });

    return mapGoogleDriveFileToFileMetadata(response);
  }

  async deleteFolder(folderId: string, recursive?: boolean): Promise<void> {
    logger.info(`Deletando pasta: ${folderId}`, { recursive });
    if (recursive) {
      const items = await this.listFolder(folderId);
      for (const item of items.items) {
        if (item.type === FileType.FOLDER) {
          await this.deleteFolder(item.id, true);
        } else {
          await this.deleteFile(item.id, true);
        }
      }
    }
    await this.deleteFile(folderId, true);
  }

  // ============================================
  // Move
  // ============================================

  async moveFile(fileId: string, newParentId: string): Promise<FileMetadata> {
    logger.info(`Movendo arquivo: ${fileId} para ${newParentId}`);
    const file = await this.client.request<GoogleDriveFile>(
      `/files/${fileId}?fields=parents`,
      {}
    );

    const previousParents = file.parents?.join(',') || '';

    await this.client.request(
      `/files/${fileId}?addParents=${newParentId}&removeParents=${previousParents}&fields=${getDefaultGoogleDriveFields()}`,
      {
        method: 'PATCH',
        body: JSON.stringify({}),
      }
    );

    return this.getMetadata(fileId);
  }

  async moveFiles(fileIds: string[], newParentId: string): Promise<FileMetadata[]> {
    const results: FileMetadata[] = [];
    for (const fileId of fileIds) {
      const result = await this.moveFile(fileId, newParentId);
      results.push(result);
    }
    return results;
  }

  // ============================================
  // Copy
  // ============================================

  async copyFile(
    fileId: string,
    destinationParentId: string,
    newName?: string
  ): Promise<FileMetadata> {
    logger.info(`Copiando arquivo: ${fileId} para ${destinationParentId}`);
    const metadata: Record<string, unknown> = {
      parents: [destinationParentId],
    };

    if (newName) {
      metadata.name = newName;
    }

    const response = await this.client.request<GoogleDriveFile>(
      `/files/${fileId}/copy?fields=${getDefaultGoogleDriveFields()}`,
      {
        method: 'POST',
        body: JSON.stringify(metadata),
      }
    );

    return mapGoogleDriveFileToFileMetadata(response);
  }

  async copyFiles(options: BatchCopyOptions[]): Promise<FileMetadata[]> {
    const results: FileMetadata[] = [];
    for (const option of options) {
      const result = await this.copyFile(
        option.sourceId,
        option.destinationParentId,
        option.newName
      );
      results.push(result);
    }
    return results;
  }

  // ============================================
  // Metadata
  // ============================================

  async getMetadata(fileId: string): Promise<FileMetadata> {
    const response = await this.client.request<GoogleDriveFile>(
      `/files/${fileId}?fields=${getDefaultGoogleDriveFields()}`,
      {}
    );

    return mapGoogleDriveFileToFileMetadata(response);
  }

  async updateMetadata(
    fileId: string,
    metadata: Partial<FileMetadata>
  ): Promise<FileMetadata> {
    logger.info(`Atualizando metadados: ${fileId}`);
    const updateData: Record<string, unknown> = {};

    if (metadata.name) {
      updateData.name = metadata.name;
    }

    if (Object.keys(updateData).length > 0) {
      await this.client.request(`/files/${fileId}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
    }

    return this.getMetadata(fileId);
  }

  // ============================================
  // List/Browse
  // ============================================

  async listFiles(options?: ListOptions): Promise<ListResult> {
    return this.listFolder(options?.parentId || this.rootFolderId, options);
  }

  async listFolder(folderId: string, options?: ListOptions): Promise<ListResult> {
    const query = `'${folderId}' in parents and trashed = false`;
    const pageSize = options?.pageSize || 100;

    const params = new URLSearchParams({
      q: query,
      spaces: 'drive',
      pageSize: pageSize.toString(),
      fields: `files(${getDefaultGoogleDriveFields()}),nextPageToken`,
      ...(options?.pageToken && { pageToken: options.pageToken }),
      ...(options?.orderBy && { orderBy: options.orderBy }),
    });

    const response = await this.client.request<GoogleDriveListResponse>(
      `/files?${params.toString()}`,
      {}
    );

    return {
      items: response.files.map(mapGoogleDriveFileToFileMetadata),
      nextPageToken: response.nextPageToken,
      totalResults: response.files.length,
    };
  }

  // ============================================
  // Search
  // ============================================

  async search(options: SearchOptions): Promise<SearchResult> {
    const query = buildGoogleDriveSearchQuery(
      options.query,
      options.parentId,
      true
    );

    const pageSize = options.maxResults || 50;

    const params = new URLSearchParams({
      q: query,
      spaces: 'drive',
      pageSize: pageSize.toString(),
      fields: `files(${getDefaultGoogleDriveFields()}),nextPageToken`,
      ...(options.pageToken && { pageToken: options.pageToken }),
    });

    const response = await this.client.request<GoogleDriveListResponse>(
      `/files?${params.toString()}`,
      {}
    );

    return {
      items: response.files.map(mapGoogleDriveFileToFileMetadata),
      nextPageToken: response.nextPageToken,
      totalResults: response.files.length,
    };
  }

  // ============================================
  // Favorites
  // ============================================

  async starFile(fileId: string): Promise<FileMetadata> {
    await this.client.request(`/files/${fileId}`, {
      method: 'PATCH',
      body: JSON.stringify({ starred: true }),
    });

    return this.getMetadata(fileId);
  }

  async unstarFile(fileId: string): Promise<FileMetadata> {
    await this.client.request(`/files/${fileId}`, {
      method: 'PATCH',
      body: JSON.stringify({ starred: false }),
    });

    return this.getMetadata(fileId);
  }

  async listStarred(options?: ListOptions): Promise<ListResult> {
    const query = 'starred = true and trashed = false';
    const pageSize = options?.pageSize || 100;

    const params = new URLSearchParams({
      q: query,
      spaces: 'drive',
      pageSize: pageSize.toString(),
      fields: `files(${getDefaultGoogleDriveFields()}),nextPageToken`,
      ...(options?.pageToken && { pageToken: options.pageToken }),
    });

    const response = await this.client.request<GoogleDriveListResponse>(
      `/files?${params.toString()}`,
      {}
    );

    return {
      items: response.files.map(mapGoogleDriveFileToFileMetadata),
      nextPageToken: response.nextPageToken,
      totalResults: response.files.length,
    };
  }

  // ============================================
  // Sharing
  // ============================================

  async getPermissions(fileId: string): Promise<FilePermission[]> {
    const response = await this.client.request<{ permissions: any[] }>(
      `/files/${fileId}/permissions?fields=permissions(id,type,role,emailAddress,displayName,expirationTime)`,
      {}
    );

    return response.permissions.map((perm) => ({
      id: perm.id,
      type: perm.type,
      role: perm.role === 'owner' ? 'owner' : perm.role === 'writer' ? 'editor' : 'viewer',
      email: perm.emailAddress,
      displayName: perm.displayName,
      expiresAt: perm.expirationTime ? new Date(perm.expirationTime) : undefined,
    }));
  }

  async addPermission(
    fileId: string,
    permission: Omit<FilePermission, 'id'>
  ): Promise<FilePermission> {
    const body = {
      type: permission.type,
      role: mapFileRoleToGoogleDriveRole(permission.role),
      ...(permission.email && { emailAddress: permission.email }),
    };

    const response = await this.client.request<any>(
      `/files/${fileId}/permissions?fields=id,type,role,emailAddress,displayName,expirationTime`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      }
    );

    return {
      id: response.id,
      type: response.type,
      role: response.role === 'owner' ? 'owner' : response.role === 'writer' ? 'editor' : 'viewer',
      email: response.emailAddress,
      displayName: response.displayName,
      expiresAt: response.expirationTime ? new Date(response.expirationTime) : undefined,
    };
  }

  async removePermission(fileId: string, permissionId: string): Promise<void> {
    await this.client.request(`/files/${fileId}/permissions/${permissionId}`, {
      method: 'DELETE',
    });
  }

  async updatePermission(
    fileId: string,
    permissionId: string,
    permission: Partial<FilePermission>
  ): Promise<FilePermission> {
    const body: Record<string, unknown> = {};

    if (permission.role) {
      body.role = mapFileRoleToGoogleDriveRole(permission.role);
    }

    const response = await this.client.request<any>(
      `/files/${fileId}/permissions/${permissionId}?fields=id,type,role,emailAddress,displayName,expirationTime`,
      {
        method: 'PATCH',
        body: JSON.stringify(body),
      }
    );

    return {
      id: response.id,
      type: response.type,
      role: response.role === 'owner' ? 'owner' : response.role === 'writer' ? 'editor' : 'viewer',
      email: response.emailAddress,
      displayName: response.displayName,
      expiresAt: response.expirationTime ? new Date(response.expirationTime) : undefined,
    };
  }

  // ============================================
  // Trash
  // ============================================

  async listTrashed(options?: ListOptions): Promise<ListResult> {
    const query = 'trashed = true';
    const pageSize = options?.pageSize || 100;

    const params = new URLSearchParams({
      q: query,
      spaces: 'drive',
      pageSize: pageSize.toString(),
      fields: `files(${getDefaultGoogleDriveFields()}),nextPageToken`,
      ...(options?.pageToken && { pageToken: options.pageToken }),
    });

    const response = await this.client.request<GoogleDriveListResponse>(
      `/files?${params.toString()}`,
      {}
    );

    return {
      items: response.files.map(mapGoogleDriveFileToFileMetadata),
      nextPageToken: response.nextPageToken,
      totalResults: response.files.length,
    };
  }

  async restoreFile(fileId: string): Promise<FileMetadata> {
    logger.info(`Restaurando arquivo da lixeira: ${fileId}`);
    await this.client.request(`/files/${fileId}`, {
      method: 'PATCH',
      body: JSON.stringify({ trashed: false }),
    });

    return this.getMetadata(fileId);
  }

  async emptyTrash(): Promise<void> {
    logger.info('Esvaziando lixeira do Google Drive');
    await this.client.request('/files/trash', {
      method: 'DELETE',
    });
  }

  // ============================================
  // Visualização e Streaming
  // ============================================

  /**
   * Retorna URL para streaming de vídeo
   * No Google Drive, podemos usar o webContentLink ou um proxy que injeta o token
   */
  getStreamUrl(fileId: string): string {
    // Para streaming real via HTML5 video tag, precisamos de um link direto.
    // O Google Drive API não fornece um link direto sem autenticação.
    // A solução é usar uma rota de API que atue como proxy.
    return `/api/files/${fileId}/stream`;
  }

  /**
   * Retorna link para visualização no navegador (Google Workspace)
   */
  async getWebViewLink(fileId: string): Promise<string> {
    const metadata = await this.getMetadata(fileId);
    return (metadata.metadata?.webViewLink as string) || '';
  }

  /**
   * Retorna URL para preview de arquivo
   */
  getPreviewUrl(fileId: string): string {
    // Rota de API que retorna o preview/thumbnail ou o próprio arquivo
    return `/api/files/${fileId}/preview`;
  }
}
