'use client';

/**
 * Página de Gerenciamento de Arquivos
 * 
 * Integra todos os componentes do módulo Files:
 * - Upload de Arquivos
 * - Gerenciamento de Pastas
 * - Lista de Arquivos
 * - Progresso de Upload
 */

import React, { useEffect, useState } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import {
  UploadArea,
  UploadProgress,
  FolderManager,
  FileList,
} from '@/modules/files/components';
import { useFileStore, useCurrentFolderFiles, useCurrentFolderSubfolders } from '@/modules/files/hooks';
import { folderService, fileService } from '@/modules/files/services';
import type { Folder, FileSystemItem } from '@/shared/types';

export default function FilesPage() {
  const { currentFolderId, setCurrentFolder, setFiles, setFolders } = useFileStore();
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Carregar conteúdo da pasta atual
   */
  useEffect(() => {
    const loadFolderContent = async () => {
      setIsLoading(true);
      try {
        // Carregar pastas filhas
        const foldersResponse = await folderService.listChildFolders(currentFolderId || null);
        if (foldersResponse.success && foldersResponse.data) {
          setFolders(foldersResponse.data);
        }

        // Carregar arquivos
        const filesResponse = await fileService.listFiles({
          folderId: currentFolderId || null,
        });
        if (filesResponse.success && filesResponse.data) {
          setFiles(filesResponse.data);
        }

        // Carregar breadcrumbs
        if (currentFolderId && currentFolderId !== 'root') {
          const pathResponse = await folderService.getFolderPath(currentFolderId);
          if (pathResponse.success && pathResponse.data) {
            const pathParts = pathResponse.data.split('/').filter(Boolean);
            const breadcrumbItems = [{ id: 'root', name: 'Meus Arquivos' }];
            // Simplificado: apenas mostrar o caminho
            setBreadcrumbs(breadcrumbItems);
          }
        } else {
          setBreadcrumbs([{ id: 'root', name: 'Meus Arquivos' }]);
        }
      } catch (error) {
        console.error('Erro ao carregar pasta:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFolderContent();
  }, [currentFolderId, setFolders, setFiles]);

  /**
   * Manipuladores de eventos
   */
  const handleUploadComplete = (fileIds: string[]) => {
    // Recarregar lista de arquivos
    fileService.listFiles({ folderId: currentFolderId || null }).then((response) => {
      if (response.success && response.data) {
        setFiles(response.data);
      }
    });
  };

  const handleFolderCreated = (folder: Folder) => {
    // Recarregar lista de pastas
    folderService.listChildFolders(currentFolderId || null).then((response) => {
      if (response.success && response.data) {
        setFolders(response.data);
      }
    });
  };

  const handleNavigateToFolder = (folderId: string) => {
    setCurrentFolder(folderId);
  };

  const handleNavigateHome = () => {
    setCurrentFolder('root');
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Gerenciamento de Arquivos
        </h1>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <button
            onClick={handleNavigateHome}
            className="flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <Home className="w-4 h-4" />
            Meus Arquivos
          </button>
          {currentFolderId && currentFolderId !== 'root' && (
            <>
              <ChevronRight className="w-4 h-4" />
              <span>{currentFolderId}</span>
            </>
          )}
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Gerenciamento de Pastas */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Pastas
            </h2>
            <FolderManager
              onFolderCreated={handleFolderCreated}
              onNavigate={handleNavigateToFolder}
            />
          </div>
        </div>

        {/* Main Content - Upload e Lista de Arquivos */}
        <div className="lg:col-span-3 space-y-6">
          {/* Upload Area */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Upload de Arquivos
            </h2>
            <UploadArea
              folderId={currentFolderId || undefined}
              onUploadComplete={handleUploadComplete}
              maxFileSize={5 * 1024 * 1024 * 1024} // 5GB
            />
          </div>

          {/* File List */}
          {!isLoading && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Arquivos
              </h2>
              <FileList />
            </div>
          )}

          {isLoading && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Progress */}
      <UploadProgress />
    </div>
  );
}
