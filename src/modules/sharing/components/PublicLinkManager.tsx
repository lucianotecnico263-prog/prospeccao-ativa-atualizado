'use client';

/**
 * Componente PublicLinkManager
 * 
 * Gerencia links públicos para compartilhamento
 */

import React, { useEffect, useState } from 'react';
import {
  Copy,
  Trash2,
  Link as LinkIcon,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { usePublicLinkManager, useShareStore } from '../hooks';
import { sharingService } from '../services';
import type { PublicShareLink, PermissionLevel } from '../types';

interface PublicLinkManagerProps {
  itemId: string;
  itemType: 'file' | 'folder';
  onLinkCreated?: () => void;
}

export function PublicLinkManager({
  itemId,
  itemType,
  onLinkCreated,
}: PublicLinkManagerProps) {
  const [links, setLinks] = useState<PublicShareLink[]>([]);
  const [level, setLevel] = useState<PermissionLevel>('viewer');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { addPublicLink, removePublicLink } = useShareStore();

  /**
   * Carregar links públicos
   */
  useEffect(() => {
    const loadLinks = async () => {
      setIsLoading(true);
      try {
        const response = await sharingService.getPublicLinks(itemId);
        if (response.success && response.data) {
          setLinks(response.data);
          setError(null);
        } else {
          setError(response.error || 'Erro ao carregar links');
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
        setError(errorMsg);
      } finally {
        setIsLoading(false);
      }
    };

    loadLinks();
  }, [itemId]);

  /**
   * Criar novo link público
   */
  const handleCreateLink = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await sharingService.createPublicLink(
        itemId,
        itemType,
        level
      );

      if (response.success && response.data) {
        setLinks([...links, response.data]);
        addPublicLink(response.data);
        setSuccess(true);
        onLinkCreated?.();

        setTimeout(() => setSuccess(false), 2000);
      } else {
        setError(response.error || 'Erro ao criar link');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Revogar link público
   */
  const handleRevokeLink = async (linkId: string) => {
    if (!confirm('Tem certeza que deseja revogar este link?')) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await sharingService.revokePublicLink(linkId);

      if (response.success) {
        setLinks(links.filter((l) => l.id !== linkId));
        removePublicLink(linkId);
        setSuccess(true);

        setTimeout(() => setSuccess(false), 2000);
      } else {
        setError(response.error || 'Erro ao revogar link');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Copiar link para clipboard
   */
  const handleCopyLink = (linkId: string, token: string) => {
    const url = `${window.location.origin}/shared/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(linkId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Mensagem de Sucesso */}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
          <p className="text-sm text-green-700 dark:text-green-200">
            Link atualizado com sucesso!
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

      {/* Criar Novo Link */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg space-y-3">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
          Criar link público
        </h3>

        <div className="flex gap-2">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as PermissionLevel)}
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="viewer">Visualizador (apenas leitura)</option>
            <option value="editor">Editor (pode editar)</option>
          </select>
          <Button
            onClick={handleCreateLink}
            variant="default"
            disabled={isLoading}
          >
            Criar Link
          </Button>
        </div>
      </div>

      {/* Lista de Links */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : links.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Links públicos ({links.length})
          </h3>
          {links.map((link) => (
            <div
              key={link.id}
              className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <LinkIcon className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {link.level === 'editor' ? 'Editor' : 'Visualizador'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {`${window.location.origin}/shared/${link.token}`}
                </p>
                {link.expiresAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Expira em: {new Date(link.expiresAt).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div className="flex gap-1 ml-2 flex-shrink-0">
                <button
                  onClick={() => handleCopyLink(link.id, link.token)}
                  className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  title={copiedId === link.id ? 'Copiado!' : 'Copiar link'}
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleRevokeLink(link.id)}
                  className="p-1 text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  title="Revogar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
          Nenhum link público criado ainda
        </p>
      )}
    </div>
  );
}
