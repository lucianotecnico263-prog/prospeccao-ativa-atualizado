'use client';

/**
 * Hook useFileStore
 * 
 * Gerencia o estado global de arquivos e pastas usando Zustand.
 * Responsável por:
 * - Manter lista de arquivos e pastas
 * - Rastrear pasta atual
 * - Gerenciar progresso de upload
 * - Controlar seleção de itens
 */

import { create } from 'zustand';
import type {
  FileStoreState,
  FileStoreActions,
  UploadProgress,
  FileListItem,
} from '../types';
import type { Folder } from '@/shared/types';

type FileStore = FileStoreState & FileStoreActions;

export const useFileStore = create<FileStore>((set) => ({
  // Estado inicial
  currentFolderId: 'root',
  files: [],
  folders: [],
  selectedItems: new Set(),
  uploadProgress: new Map(),
  isLoading: false,
  error: null,

  // Ações
  setCurrentFolder: (folderId) =>
    set({
      currentFolderId: folderId,
      selectedItems: new Set(), // Limpar seleção ao mudar de pasta
    }),

  setFiles: (files) =>
    set({
      files,
    }),

  setFolders: (folders) =>
    set({
      folders,
    }),

  toggleItemSelection: (itemId) =>
    set((state) => {
      const newSelection = new Set(state.selectedItems);
      if (newSelection.has(itemId)) {
        newSelection.delete(itemId);
      } else {
        newSelection.add(itemId);
      }
      return { selectedItems: newSelection };
    }),

  clearSelection: () =>
    set({
      selectedItems: new Set(),
    }),

  setUploadProgress: (fileId, progress) =>
    set((state) => {
      const newProgress = new Map(state.uploadProgress);
      newProgress.set(fileId, progress);
      return { uploadProgress: newProgress };
    }),

  removeUploadProgress: (fileId) =>
    set((state) => {
      const newProgress = new Map(state.uploadProgress);
      newProgress.delete(fileId);
      return { uploadProgress: newProgress };
    }),

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),
}));

/**
 * Hook para obter apenas os arquivos da pasta atual
 */
export function useCurrentFolderFiles() {
  const { currentFolderId, files } = useFileStore();
  return files.filter((f) => f.folderId === currentFolderId);
}

/**
 * Hook para obter apenas as pastas filhas da pasta atual
 */
export function useCurrentFolderSubfolders() {
  const { currentFolderId, folders } = useFileStore();
  return folders.filter((f) => f.parentId === currentFolderId);
}

/**
 * Hook para gerenciar upload
 */
export function useUploadManager() {
  const {
    uploadProgress,
    setUploadProgress,
    removeUploadProgress,
    setError,
  } = useFileStore();

  const addUploadProgress = (fileId: string, progress: number) => {
    const currentProgress = uploadProgress.get(fileId);
    setUploadProgress(fileId, {
      fileId,
      fileName: currentProgress?.fileName || fileId,
      progress,
      status: progress === 100 ? 'completed' : 'uploading',
    });
  };

  const removeUpload = (fileId: string) => {
    removeUploadProgress(fileId);
  };

  const getUploadProgress = (fileId: string) => {
    return uploadProgress.get(fileId);
  };

  const getAllUploads = () => {
    return Array.from(uploadProgress.values());
  };

  const hasActiveUploads = () => {
    return uploadProgress.size > 0;
  };

  return {
    addUploadProgress,
    removeUpload,
    getUploadProgress,
    getAllUploads,
    hasActiveUploads,
    setError,
  };
}

/**
 * Hook para gerenciar seleção de itens
 */
export function useItemSelection() {
  const { selectedItems, toggleItemSelection, clearSelection } = useFileStore();

  const isSelected = (itemId: string) => {
    return selectedItems.has(itemId);
  };

  const getSelectedItems = () => {
    return Array.from(selectedItems);
  };

  const selectAll = (itemIds: string[]) => {
    itemIds.forEach((id) => {
      if (!selectedItems.has(id)) {
        toggleItemSelection(id);
      }
    });
  };

  return {
    selectedItems,
    toggleItemSelection,
    clearSelection,
    isSelected,
    getSelectedItems,
    selectAll,
    hasSelection: selectedItems.size > 0,
    selectionCount: selectedItems.size,
  };
}
