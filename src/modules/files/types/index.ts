/**
 * Tipos específicos do módulo Files
 * Estes tipos estendem e complementam os tipos compartilhados
 */

import type { File, Folder, FileSystemItem } from '@/shared/types';

// ============================================
// Upload Types
// ============================================

export interface UploadProgress {
  fileId: string;
  fileName: string;
  progress: number; // 0-100
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
  uploadedBytes?: number;
  totalBytes?: number;
}

export interface UploadRequest {
  file: File;
  folderId?: string;
  onProgress?: (progress: UploadProgress) => void;
}

export interface UploadResponse {
  success: boolean;
  fileId?: string;
  error?: string;
}

export interface MultipleUploadResponse {
  successful: string[]; // fileIds
  failed: Array<{ fileName: string; error: string }>;
}

// ============================================
// Folder Management Types
// ============================================

export interface FolderHierarchy extends Folder {
  children?: FolderHierarchy[];
  fileCount?: number;
}

export interface CreateFolderRequest {
  name: string;
  parentId?: string;
}

export interface RenameFolderRequest {
  folderId: string;
  newName: string;
}

export interface MoveFolderRequest {
  folderId: string;
  newParentId?: string;
}

export interface DeleteFolderRequest {
  folderId: string;
  recursive?: boolean; // Se true, deleta conteúdo também
}

// ============================================
// File Management Types
// ============================================

export interface RenameFileRequest {
  fileId: string;
  newName: string;
}

export interface MoveFileRequest {
  fileId: string;
  newFolderId?: string;
}

export interface DeleteFileRequest {
  fileId: string;
}

// ============================================
// Drag and Drop Types
// ============================================

export interface DragDropEvent {
  type: 'file' | 'folder';
  id: string;
  name: string;
}

export interface DropZoneState {
  isDragging: boolean;
  draggedItems?: DragDropEvent[];
  targetFolderId?: string;
}

// ============================================
// File List Types
// ============================================

export interface FileListItem extends FileSystemItem {
  ownerId: string;
  folderId?: string;
  googleDriveId?: string;
}

export interface FileListOptions {
  folderId?: string;
  sortBy?: 'name' | 'date' | 'size' | 'type';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

// ============================================
// Store State Types
// ============================================

export interface FileStoreState {
  currentFolderId: string | null;
  files: FileListItem[];
  folders: Folder[];
  selectedItems: Set<string>;
  uploadProgress: Map<string, UploadProgress>;
  isLoading: boolean;
  error: string | null;
}

export interface FileStoreActions {
  setCurrentFolder: (folderId: string | null) => void;
  setFiles: (files: FileListItem[]) => void;
  setFolders: (folders: Folder[]) => void;
  toggleItemSelection: (itemId: string) => void;
  clearSelection: () => void;
  setUploadProgress: (fileId: string, progress: UploadProgress) => void;
  removeUploadProgress: (fileId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// ============================================
// Service Response Types
// ============================================

export interface FileServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
