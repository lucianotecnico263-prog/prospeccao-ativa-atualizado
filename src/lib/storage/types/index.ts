/**
 * Tipos e Interfaces da Storage Layer
 * 
 * Define o contrato para todas as operações de armazenamento
 */

// ============================================
// Enums
// ============================================

export enum StorageProviderType {
  LOCAL = 'local',
  GOOGLE_DRIVE = 'google_drive',
  ONEDRIVE = 'onedrive',
  DROPBOX = 'dropbox',
  S3 = 's3',
}

export enum FileType {
  FILE = 'file',
  FOLDER = 'folder',
  DOCUMENT = 'document',
  SPREADSHEET = 'spreadsheet',
  VIDEO = 'video',
  IMAGE = 'image',
  AUDIO = 'audio',
  PDF = 'pdf',
  OTHER = 'other',
}

// ============================================
// File Metadata
// ============================================

export interface FileMetadata {
  id: string;
  name: string;
  type: FileType;
  size: number;
  mimeType: string;
  createdAt: Date;
  updatedAt: Date;
  modifiedBy?: string;
  parentId?: string;
  path?: string;
  isStarred?: boolean;
  isShared?: boolean;
  permissions?: FilePermission[];
  metadata?: Record<string, unknown>;
}

export interface FilePermission {
  id: string;
  type: 'user' | 'group' | 'public';
  role: 'owner' | 'editor' | 'viewer';
  email?: string;
  displayName?: string;
  expiresAt?: Date;
}

// ============================================
// Upload/Download
// ============================================

export interface UploadOptions {
  parentId?: string;
  name?: string;
  mimeType?: string;
  metadata?: Record<string, unknown>;
  onProgress?: (progress: UploadProgress) => void;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface DownloadOptions {
  onProgress?: (progress: DownloadProgress) => void;
}

export interface DownloadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

// ============================================
// Search
// ============================================

export interface SearchOptions {
  query: string;
  parentId?: string;
  fileType?: FileType;
  mimeType?: string;
  maxResults?: number;
  pageToken?: string;
}

export interface SearchResult {
  items: FileMetadata[];
  nextPageToken?: string;
  totalResults?: number;
}

// ============================================
// List/Browse
// ============================================

export interface ListOptions {
  parentId?: string;
  pageSize?: number;
  pageToken?: string;
  orderBy?: 'name' | 'modifiedTime' | 'createdTime';
  orderDirection?: 'asc' | 'desc';
}

export interface ListResult {
  items: FileMetadata[];
  nextPageToken?: string;
  totalResults?: number;
}

// ============================================
// Batch Operations
// ============================================

export interface BatchCopyOptions {
  sourceId: string;
  destinationParentId: string;
  newName?: string;
}

export interface BatchMoveOptions {
  fileId: string;
  newParentId: string;
}

export interface BatchDeleteOptions {
  fileIds: string[];
  permanent?: boolean;
}

// ============================================
// Storage Provider Interface
// ============================================

export interface IStorageProvider {
  // Identificação
  getProviderType(): StorageProviderType;
  isConnected(): Promise<boolean>;

  // Upload
  uploadFile(
    file: File,
    options?: UploadOptions
  ): Promise<FileMetadata>;

  uploadFiles(
    files: File[],
    options?: UploadOptions
  ): Promise<FileMetadata[]>;

  // Download
  downloadFile(fileId: string, options?: DownloadOptions): Promise<Blob>;

  // Delete
  deleteFile(fileId: string, permanent?: boolean): Promise<void>;
  deleteFiles(fileIds: string[], permanent?: boolean): Promise<void>;

  // Rename
  renameFile(fileId: string, newName: string): Promise<FileMetadata>;

  // Folder Operations
  createFolder(name: string, parentId?: string): Promise<FileMetadata>;
  deleteFolder(folderId: string, recursive?: boolean): Promise<void>;

  // Move
  moveFile(fileId: string, newParentId: string): Promise<FileMetadata>;
  moveFiles(fileIds: string[], newParentId: string): Promise<FileMetadata[]>;

  // Copy
  copyFile(fileId: string, destinationParentId: string, newName?: string): Promise<FileMetadata>;
  copyFiles(options: BatchCopyOptions[]): Promise<FileMetadata[]>;

  // Metadata
  getMetadata(fileId: string): Promise<FileMetadata>;
  updateMetadata(fileId: string, metadata: Partial<FileMetadata>): Promise<FileMetadata>;

  // List/Browse
  listFiles(options?: ListOptions): Promise<ListResult>;
  listFolder(folderId: string, options?: ListOptions): Promise<ListResult>;

  // Search
  search(options: SearchOptions): Promise<SearchResult>;

  // Favorites
  starFile(fileId: string): Promise<FileMetadata>;
  unstarFile(fileId: string): Promise<FileMetadata>;
  listStarred(options?: ListOptions): Promise<ListResult>;

  // Sharing
  getPermissions(fileId: string): Promise<FilePermission[]>;
  addPermission(fileId: string, permission: Omit<FilePermission, 'id'>): Promise<FilePermission>;
  removePermission(fileId: string, permissionId: string): Promise<void>;
  updatePermission(fileId: string, permissionId: string, permission: Partial<FilePermission>): Promise<FilePermission>;

  // Trash
  listTrashed(options?: ListOptions): Promise<ListResult>;
  restoreFile(fileId: string): Promise<FileMetadata>;
  emptyTrash(): Promise<void>;
  
  // Visualização e Streaming
  getStreamUrl(fileId: string): string;
  getWebViewLink(fileId: string): Promise<string>;
  getPreviewUrl(fileId: string): string;
}

// ============================================
// Storage Service Response
// ============================================

export interface StorageServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}
