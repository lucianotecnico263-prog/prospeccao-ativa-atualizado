'use client';

/**
 * Componente PermissionsList
 * 
 * Exibe e gerencia lista de permissões
 */

import React, { useEffect, useState } from 'react';
import {
  Trash2,
  Edit2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useSharing } from '../hooks/useSharing';
import { useShareStore } from '../hooks/useShareStore';
import type { PermissionLevel } from '../types';

interface PermissionsListProps {
  itemId: string;
  onPermissionUpdated?: () => void;
}

export function PermissionsList({
  itemId,
  onPermissionUpdated,
}: PermissionsListProps) {
  const { permissions, isLoading: isStoreLoading } = useShareStore();
  const { fetchShareInfo, updatePermission, removePermission, isProcessing } = useSharing();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLevel, setEditingLevel] = useState<PermissionLevel>('viewer');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  /**
   * Carregar permissões
   */
  useEffect(() => {
    fetchShareInfo(itemId);
  }, [itemId, fetchShareInfo]);

  /**
   * Atualizar permissão
   */
  const handleUpdatePermission = async (permissionId: string) => {
    setError(null);
    await updatePermission(itemId, permissionId, editingLevel);
    setEditingId(null);
    setSuccess(true);
    onPermissionUpdated?.();
    setTimeout(() => setSuccess(false), 2000);
  };

  /**
   * Remover permissão
   */
  const handleRemovePermission = async (permissionId: string) => {
    if (!confirm('Tem certeza que deseja revogar o acesso?')) {
      return;
    }

    setError(null);
    await removePermission(itemId, permissionId);
    setSuccess(true);
    onPermissionUpdated?.();
    setTimeout(() => setSuccess(false), 2000);
  };

  if (isStoreLoading && permissions.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mensagem de Sucesso */}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
          <p className="text-sm text-green-700 dark:text-green-200">
            Permissão atualizada com sucesso!
          </p>
        </div>
      )}

      {/* Mensagem de Erro */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Lista */}
      {permissions.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Compartilhado com ({permissions.length})
          </h3>
          {permissions.map((permission) => (
            <div
              key={permission.id}
              className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
            >
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {permission.email || permission.userId}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {permission.level === 'owner'
                    ? 'Proprietário'
                    : permission.level === 'editor'
                    ? 'Editor'
                    : 'Visualizador'}
                </p>
              </div>

              {editingId === permission.id ? (
                <div className="flex gap-2">
                  <select
                    value={editingLevel}
                    onChange={(e) =>
                      setEditingLevel(e.target.value as PermissionLevel)
                    }
                    className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                  >
                    <option value="viewer">Visualizador</option>
                    <option value="editor">Editor</option>
                    <option value="owner">Proprietário</option>
                  </select>
                  <Button
                    onClick={() => handleUpdatePermission(permission.id)}
                    size="sm"
                    variant="default"
                    disabled={isProcessing}
                  >
                    Salvar
                  </Button>
                  <Button
                    onClick={() => setEditingId(null)}
                    size="sm"
                    variant="outline"
                    disabled={isProcessing}
                  >
                    Cancelar
                  </Button>
                </div>
              ) : (
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingId(permission.id);
                      setEditingLevel(permission.level);
                    }}
                    className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemovePermission(permission.id)}
                    className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    title="Remover"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
          Este item não foi compartilhado com ninguém ainda
        </p>
      )}
    </div>
  );
}
