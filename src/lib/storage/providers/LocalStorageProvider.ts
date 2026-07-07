/**
 * LocalStorageProvider
 * 
 * Implementação de armazenamento local/mockado
 * Utiliza dados em memória para demonstração e testes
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
  UploadProgress,
  BatchCopyOptions,
} from '../types';
import {
  StorageProviderType as StorageProviderTypeEnum,
  FileType,
} from '../types';
import { delay } from '@/shared/utils';

export class LocalStorageProvider implements IStorageProvider {
  private files: Map<string, FileMetadata> = new Map();
  private permissions: Map<string, FilePermission[]> = new Map();
  private trash: Map<string, FileMetadata> = new Map();
  private connected = true;

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData() {
    // Criar dados de exemplo
    const rootFolder: FileMetadata = {
      id: 'root',
      name: 'Meu Drive',
      type: FileType.FOLDER,
      size: 0,
      mimeType: 'application/vnd.google-apps.folder',
      createdAt: new Date(),
      updatedAt: new Date(),
      path: '/',
    };

    const documentsFolder: FileMetadata = {
      id: 'folder_docs',
      name: 'Documentos',
      type: FileType.FOLDER,
      size: 0,
      mimeType: 'application/vnd.google-apps.folder',
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: 'root',
      path: '/Documentos',
    };

    const imagesFolder: FileMetadata = {
      id: 'folder_images',
      name: 'Imagens',
      type: FileType.FOLDER,
      size: 0,
      mimeType: 'application/vnd.google-apps.folder',
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: 'root',
      path: '/Imagens',
    };

    const file1: FileMetadata = {
      id: 'file_1',
      name: 'Relatório Trimestral.pdf',
      type: FileType.PDF,
      size: 2048000,
      mimeType: 'application/pdf',
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: 'folder_docs',
      path: '/Documentos/Relatório Trimestral.pdf',
      isStarred: false,
      isShared: false,
    };

    const file2: FileMetadata = {
      id: 'file_2',
      name: 'Planilha de Vendas.xlsx',
      type: FileType.SPREADSHEET,
      size: 1024000,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: 'folder_docs',
      path: '/Documentos/Planilha de Vendas.xlsx',
      isStarred: false,
      isShared: false,
    };

    this.files.set(rootFolder.id, rootFolder);
    this.files.set(documentsFolder.id, documentsFolder);
    this.files.set(imagesFolder.id, imagesFolder);
    this.files.set(file1.id, file1);
    this.files.set(file2.id, file2);
  }

  getProviderType(): StorageProviderType {
    return StorageProviderTypeEnum.LOCAL;
  }

  async isConnected(): Promise<boolean> {
    return this.connected;
  }

  async uploadFile(file: File, options?: UploadOptions): Promise<FileMetadata> {
    await delay(500);

    const fileId = `file_${Date.now()}`;
    const metadata: FileMetadata = {
      id: fileId,
      name: options?.name || file.name,
      type: this.getFileType(file.type),
      size: file.size,
      mimeType: options?.mimeType || file.type,
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: options?.parentId || 'root',
      path: `${this.getParentPath(options?.parentId)}/${options?.name || file.name}`,
      isStarred: false,
      isShared: false,
      metadata: options?.metadata,
    };

    this.files.set(fileId, metadata);

    // Simular progresso
    if (options?.onProgress) {
      for (let i = 0; i <= 100; i += 10) {
        await delay(50);
        options.onProgress({
          loaded: (file.size * i) / 100,
          total: file.size,
          percentage: i,
        });
      }
    }

    return metadata;
  }

  async uploadFiles(files: File[], options?: UploadOptions): Promise<FileMetadata[]> {
    const results: FileMetadata[] = [];
    for (const file of files) {
      const result = await this.uploadFile(file, options);
      results.push(result);
    }
    return results;
  }

  async downloadFile(fileId: string, options?: DownloadOptions): Promise<Blob> {
    await delay(300);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    // Simular progresso
    if (options?.onProgress) {
      for (let i = 0; i <= 100; i += 10) {
        await delay(30);
        options.onProgress({
          loaded: (file.size * i) / 100,
          total: file.size,
          percentage: i,
        });
      }
    }

    return new Blob([`Mock content of ${file.name}`], { type: file.mimeType });
  }

  async deleteFile(fileId: string, permanent?: boolean): Promise<void> {
    await delay(100);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    if (permanent) {
      this.files.delete(fileId);
      this.trash.delete(fileId);
    } else {
      this.files.delete(fileId);
      this.trash.set(fileId, file);
    }
  }

  async deleteFiles(fileIds: string[], permanent?: boolean): Promise<void> {
    for (const fileId of fileIds) {
      await this.deleteFile(fileId, permanent);
    }
  }

  async renameFile(fileId: string, newName: string): Promise<FileMetadata> {
    await delay(100);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    file.name = newName;
    file.updatedAt = new Date();

    return file;
  }

  async createFolder(name: string, parentId?: string): Promise<FileMetadata> {
    await delay(100);

    const folderId = `folder_${Date.now()}`;
    const metadata: FileMetadata = {
      id: folderId,
      name,
      type: FileType.FOLDER,
      size: 0,
      mimeType: 'application/vnd.google-apps.folder',
      createdAt: new Date(),
      updatedAt: new Date(),
      parentId: parentId || 'root',
      path: `${this.getParentPath(parentId)}/${name}`,
    };

    this.files.set(folderId, metadata);
    return metadata;
  }

  async deleteFolder(folderId: string, recursive?: boolean): Promise<void> {
    await delay(100);

    const folder = this.files.get(folderId);
    if (!folder || folder.type !== FileType.FOLDER) {
      throw new Error(`Pasta não encontrada: ${folderId}`);
    }

    if (recursive) {
      const childFiles = Array.from(this.files.values()).filter(
        (f) => f.parentId === folderId
      );
      for (const child of childFiles) {
        if (child.type === FileType.FOLDER) {
          await this.deleteFolder(child.id, true);
        } else {
          await this.deleteFile(child.id, true);
        }
      }
    }

    this.files.delete(folderId);
  }

  async moveFile(fileId: string, newParentId: string): Promise<FileMetadata> {
    await delay(100);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    file.parentId = newParentId;
    file.updatedAt = new Date();

    return file;
  }

  async moveFiles(fileIds: string[], newParentId: string): Promise<FileMetadata[]> {
    const results: FileMetadata[] = [];
    for (const fileId of fileIds) {
      const result = await this.moveFile(fileId, newParentId);
      results.push(result);
    }
    return results;
  }

  async copyFile(
    fileId: string,
    destinationParentId: string,
    newName?: string
  ): Promise<FileMetadata> {
    await delay(100);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    const copiedFile: FileMetadata = {
      ...file,
      id: `file_${Date.now()}`,
      name: newName || `${file.name} (cópia)`,
      parentId: destinationParentId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.files.set(copiedFile.id, copiedFile);
    return copiedFile;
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

  async getMetadata(fileId: string): Promise<FileMetadata> {
    await delay(50);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    return file;
  }

  async updateMetadata(
    fileId: string,
    metadata: Partial<FileMetadata>
  ): Promise<FileMetadata> {
    await delay(100);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    Object.assign(file, metadata, { updatedAt: new Date() });
    return file;
  }

  async listFiles(options?: ListOptions): Promise<ListResult> {
    await delay(100);

    const parentId = options?.parentId || 'root';
    const items = Array.from(this.files.values()).filter(
      (f) => f.parentId === parentId
    );

    return {
      items,
      totalResults: items.length,
    };
  }

  async listFolder(folderId: string, options?: ListOptions): Promise<ListResult> {
    return this.listFiles({ ...options, parentId: folderId });
  }

  async search(options: SearchOptions): Promise<SearchResult> {
    await delay(100);

    const query = options.query.toLowerCase();
    const items = Array.from(this.files.values()).filter((f) =>
      f.name.toLowerCase().includes(query)
    );

    return {
      items,
      totalResults: items.length,
    };
  }

  async starFile(fileId: string): Promise<FileMetadata> {
    await delay(50);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    file.isStarred = true;
    file.updatedAt = new Date();

    return file;
  }

  async unstarFile(fileId: string): Promise<FileMetadata> {
    await delay(50);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    file.isStarred = false;
    file.updatedAt = new Date();

    return file;
  }

  async listStarred(options?: ListOptions): Promise<ListResult> {
    await delay(100);

    const items = Array.from(this.files.values()).filter((f) => f.isStarred);

    return {
      items,
      totalResults: items.length,
    };
  }

  async getPermissions(fileId: string): Promise<FilePermission[]> {
    await delay(50);

    return this.permissions.get(fileId) || [];
  }

  async addPermission(
    fileId: string,
    permission: Omit<FilePermission, 'id'>
  ): Promise<FilePermission> {
    await delay(100);

    const file = this.files.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado: ${fileId}`);
    }

    const newPermission: FilePermission = {
      ...permission,
      id: `perm_${Date.now()}`,
    };

    const permissions = this.permissions.get(fileId) || [];
    permissions.push(newPermission);
    this.permissions.set(fileId, permissions);

    return newPermission;
  }

  async removePermission(fileId: string, permissionId: string): Promise<void> {
    await delay(100);

    const permissions = this.permissions.get(fileId) || [];
    const index = permissions.findIndex((p) => p.id === permissionId);

    if (index > -1) {
      permissions.splice(index, 1);
      this.permissions.set(fileId, permissions);
    }
  }

  async updatePermission(
    fileId: string,
    permissionId: string,
    permission: Partial<FilePermission>
  ): Promise<FilePermission> {
    await delay(100);

    const permissions = this.permissions.get(fileId) || [];
    const perm = permissions.find((p) => p.id === permissionId);

    if (!perm) {
      throw new Error(`Permissão não encontrada: ${permissionId}`);
    }

    Object.assign(perm, permission);
    return perm;
  }

  async listTrashed(options?: ListOptions): Promise<ListResult> {
    await delay(100);

    const items = Array.from(this.trash.values());

    return {
      items,
      totalResults: items.length,
    };
  }

  async restoreFile(fileId: string): Promise<FileMetadata> {
    await delay(100);

    const file = this.trash.get(fileId);
    if (!file) {
      throw new Error(`Arquivo não encontrado na lixeira: ${fileId}`);
    }

    this.trash.delete(fileId);
    this.files.set(fileId, file);

    return file;
  }

  async emptyTrash(): Promise<void> {
    await delay(100);
    this.trash.clear();
  }

  private getFileType(mimeType: string): FileType {
    if (mimeType.startsWith('image/')) return FileType.IMAGE;
    if (mimeType.startsWith('video/')) return FileType.VIDEO;
    if (mimeType.startsWith('audio/')) return FileType.AUDIO;
    if (mimeType === 'application/pdf') return FileType.PDF;
    if (
      mimeType ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
      return FileType.SPREADSHEET;
    if (
      mimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
      return FileType.DOCUMENT;
    return FileType.OTHER;
  }

  private getParentPath(parentId?: string): string {
    if (!parentId || parentId === 'root') return '';
    const parent = this.files.get(parentId);
    return parent?.path || '';
  }
}
