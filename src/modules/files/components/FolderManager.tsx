'use client';

/**
 * Componente FolderManager
 * 
 * Gerencia operações com pastas:
 * - Criar pasta
 * - Renomear
 * - Excluir
 * - Mover
 */

import React, { useState } from 'react';
import {
  FolderPlus,
  Trash2,
  Edit2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useFileStore, useCurrentFolderSubfolders } from '../hooks';
import { folderService } from '../services';
import type { Folder } from '@/shared/types';

interface FolderManagerProps {
  onFolderCreated?: (folder: Folder) => void;
  onFolderDeleted?: (folderId: string) => void;
  onFolderRenamed?: (folderId: string, newName: string) => void;
  onFolderMoved?: (folderId: string, newParentId?: string) => void;
  onNavigate?: (folderId: string) => void;
}

export function FolderManager({
  onFolderCreated,
  onFolderDeleted,
  onFolderRenamed,
  onFolderMoved,
  onNavigate,
}: FolderManagerProps) {
  const { currentFolderId, setCurrentFolder, setError } = useFileStore();
  const subfolders = useCurrentFolderSubfolders();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [error, setLocalError] = useState<string | null>(null);

  /**
   * Criar nova pasta
   */
  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      setLocalError('Nome da pasta é obrigatório');
      return;
    }

    try {
      const response = await folderService.createFolder({
        name: newFolderName,
        parentId: currentFolderId || undefined,
      });

      if (response.success && response.data) {
        onFolderCreated?.(response.data);
        setNewFolderName('');
        setShowCreateForm(false);
        setLocalError(null);
      } else {
        setLocalError(response.error || 'Erro ao criar pasta');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setLocalError(errorMsg);
    }
  };

  /**
   * Renomear pasta
   */
  const handleRenameFolder = async (folderId: string) => {
    if (!editingName.trim()) {
      setLocalError('Nome da pasta é obrigatório');
      return;
    }

    try {
      const response = await folderService.renameFolder({
        folderId,
        newName: editingName,
      });

      if (response.success) {
        onFolderRenamed?.(folderId, editingName);
        setEditingFolderId(null);
        setEditingName('');
        setLocalError(null);
      } else {
        setLocalError(response.error || 'Erro ao renomear pasta');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setLocalError(errorMsg);
    }
  };

  /**
   * Deletar pasta
   */
  const handleDeleteFolder = async (folderId: string) => {
    if (!confirm('Tem certeza que deseja deletar esta pasta?')) {
      return;
    }

    try {
      const response = await folderService.deleteFolder({
        folderId,
        recursive: true,
      });

      if (response.success) {
        onFolderDeleted?.(folderId);
        setLocalError(null);
      } else {
        setLocalError(response.error || 'Erro ao deletar pasta');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setLocalError(errorMsg);
    }
  };

  /**
   * Navegar para pasta
   */
  const handleNavigateToFolder = (folderId: string) => {
    setCurrentFolder(folderId);
    onNavigate?.(folderId);
  };

  return (
    <div className="space-y-4">
      {/* Botão Criar Pasta */}
      <div className="flex gap-2">
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <FolderPlus className="w-4 h-4" />
          Nova Pasta
        </Button>
      </div>

      {/* Formulário Criar Pasta */}
      {showCreateForm && (
        <div className="p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg space-y-3">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Nome da pasta"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleCreateFolder();
              }
            }}
          />
          <div className="flex gap-2">
            <Button
              onClick={handleCreateFolder}
              size="sm"
              variant="default"
            >
              Criar
            </Button>
            <Button
              onClick={() => {
                setShowCreateForm(false);
                setNewFolderName('');
                setLocalError(null);
              }}
              size="sm"
              variant="outline"
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {/* Mensagem de Erro */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Lista de Pastas */}
      {subfolders.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Pastas ({subfolders.length})
          </h3>
          <div className="space-y-1">
            {subfolders.map((folder) => (
              <FolderItem
                key={folder.id}
                folder={folder}
                isEditing={editingFolderId === folder.id}
                editingName={editingName}
                onEdit={() => {
                  setEditingFolderId(folder.id);
                  setEditingName(folder.name);
                }}
                onSaveEdit={() => handleRenameFolder(folder.id)}
                onCancelEdit={() => {
                  setEditingFolderId(null);
                  setEditingName('');
                }}
                onEditingNameChange={setEditingName}
                onDelete={() => handleDeleteFolder(folder.id)}
                onNavigate={() => handleNavigateToFolder(folder.id)}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Nenhuma pasta nesta localização
        </p>
      )}
    </div>
  );
}

interface FolderItemProps {
  folder: Folder;
  isEditing: boolean;
  editingName: string;
  onEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onEditingNameChange: (name: string) => void;
  onDelete: () => void;
  onNavigate: () => void;
}

function FolderItem({
  folder,
  isEditing,
  editingName,
  onEdit,
  onSaveEdit,
  onCancelEdit,
  onEditingNameChange,
  onDelete,
  onNavigate,
}: FolderItemProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      {isEditing ? (
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            value={editingName}
            onChange={(e) => onEditingNameChange(e.target.value)}
            className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
            autoFocus
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                onSaveEdit();
              }
            }}
          />
          <Button
            onClick={onSaveEdit}
            size="sm"
            variant="default"
            className="text-xs"
          >
            Salvar
          </Button>
          <Button
            onClick={onCancelEdit}
            size="sm"
            variant="outline"
            className="text-xs"
          >
            Cancelar
          </Button>
        </div>
      ) : (
        <>
          <button
            onClick={onNavigate}
            className="flex items-center gap-2 flex-1 text-left hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {folder.name}
            </span>
          </button>
          <div className="flex gap-1">
            <button
              onClick={onEdit}
              className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              title="Renomear"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              title="Deletar"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
