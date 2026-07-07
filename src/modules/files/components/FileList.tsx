'use client';

/**
 * Componente FileList
 * 
 * Exibe lista de arquivos com:
 * - Ícones por tipo
 * - Informações de tamanho e data
 * - Seleção múltipla
 * - Ações (renomear, mover, deletar, visualizar)
 * 
 * OTIMIZADO com React.memo, useMemo e useCallback
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  Trash2,
  Edit2,
  File,
  AlertCircle,
  Download,
  Eye,
} from 'lucide-react';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { useCurrentFolderFiles, useItemSelection } from '../hooks';
import { fileService } from '../services';
import { formatBytes, formatDate } from '@/shared/utils';
import type { FileListItem } from '../types';
import { FilePreview } from './FilePreview';

interface FileListProps {
  onFileDeleted?: (fileId: string) => void;
  onFileRenamed?: (fileId: string, newName: string) => void;
  onFileMoved?: (fileId: string, newFolderId?: string) => void;
}

export function FileList({
  onFileDeleted,
  onFileRenamed,
  onFileMoved,
}: FileListProps) {
  const files = useCurrentFolderFiles();
  const { isSelected, toggleItemSelection, clearSelection } = useItemSelection();
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);

  /**
   * Verifica se todos os arquivos estão selecionados
   */
  const allSelected = useMemo(() => 
    files.length > 0 && files.every((f) => isSelected(f.id)),
    [files, isSelected]
  );

  /**
   * Renomear arquivo
   */
  const handleRenameFile = useCallback(async (fileId: string, name: string) => {
    if (!name.trim()) {
      setError('Nome do arquivo é obrigatório');
      return;
    }

    try {
      const response = await fileService.renameFile(fileId, name);

      if (response.success) {
        onFileRenamed?.(fileId, name);
        setEditingFileId(null);
        setEditingName('');
        setError(null);
      } else {
        setError(response.error || 'Erro ao renomear arquivo');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
    }
  }, [onFileRenamed]);

  /**
   * Deletar arquivo
   */
  const handleDeleteFile = useCallback(async (fileId: string, fileName: string) => {
    if (!confirm(`Tem certeza que deseja deletar "${fileName}"?`)) {
      return;
    }

    try {
      const response = await fileService.deleteFile(fileId);

      if (response.success) {
        onFileDeleted?.(fileId);
        setError(null);
      } else {
        setError(response.error || 'Erro ao deletar arquivo');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
    }
  }, [onFileDeleted]);

  /**
   * Download de arquivo
   */
  const handleDownloadFile = useCallback(async (fileId: string, fileName: string) => {
    try {
      const response = await fileService.downloadFile(fileId);

      if (response.success && response.data) {
        // Criar link temporário para download no browser
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        setError(null);
      } else {
        setError(response.error || 'Erro ao fazer download');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
    }
  }, []);

  if (files.length === 0) {
    return (
      <div className="text-center py-12">
        <File className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">
          Nenhum arquivo nesta pasta
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mensagem de Erro */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Tabela de Arquivos */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="px-4 py-3 text-left">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      files.forEach((f) => {
                        if (!isSelected(f.id)) {
                          toggleItemSelection(f.id);
                        }
                      });
                    } else {
                      clearSelection();
                    }
                  }}
                />
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                Nome
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                Tamanho
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                Data
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700 dark:text-gray-300">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <FileListRow
                key={file.id}
                file={file}
                isSelected={isSelected(file.id)}
                isEditing={editingFileId === file.id}
                editingName={editingName}
                onToggleSelect={() => toggleItemSelection(file.id)}
                onEdit={() => {
                  setEditingFileId(file.id);
                  setEditingName(file.name);
                }}
                onSaveEdit={() => handleRenameFile(file.id, editingName)}
                onCancelEdit={() => {
                  setEditingFileId(null);
                  setEditingName('');
                }}
                onEditingNameChange={setEditingName}
                onDelete={() => handleDeleteFile(file.id, file.name)}
                onDownload={() => handleDownloadFile(file.id, file.name)}
                onPreview={() => setPreviewFileId(file.id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Preview Modal */}
      {previewFileId && (
        <FilePreview 
          fileId={previewFileId} 
          onClose={() => setPreviewFileId(null)} 
        />
      )}
    </div>
  );
}

interface FileListRowProps {
  file: FileListItem;
  isSelected: boolean;
  isEditing: boolean;
  editingName: string;
  onToggleSelect: () => void;
  onEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onEditingNameChange: (name: string) => void;
  onDelete: () => void;
  onDownload: () => void;
  onPreview: () => void;
}

const FileListRow = React.memo(function FileListRow({
  file,
  isSelected,
  isEditing,
  editingName,
  onToggleSelect,
  onEdit,
  onSaveEdit,
  onCancelEdit,
  onEditingNameChange,
  onDelete,
  onDownload,
  onPreview,
}: FileListRowProps) {
  return (
    <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors group">
      <td className="px-4 py-3">
        <Checkbox
          checked={isSelected}
          onCheckedChange={onToggleSelect}
        />
      </td>
      <td className="px-4 py-3">
        {isEditing ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={editingName}
              onChange={(e) => onEditingNameChange(e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
              autoFocus
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  onSaveEdit();
                }
              }}
            />
            <button
              onClick={onSaveEdit}
              className="text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Salvar
            </button>
            <button
              onClick={onCancelEdit}
              className="text-xs px-2 py-1 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-gray-100 rounded hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <span className="text-sm text-gray-900 dark:text-gray-100">
            {file.name}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {file.size ? formatBytes(file.size) : '-'}
        </span>
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {formatDate(file.createdAt)}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onPreview}
            className="p-1 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            title="Visualizar"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={onEdit}
            className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            title="Renomear"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={onDownload}
            className="p-1 text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            title="Deletar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
});
