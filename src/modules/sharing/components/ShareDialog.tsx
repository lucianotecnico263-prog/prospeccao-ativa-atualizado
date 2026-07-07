'use client';

/**
 * Componente ShareDialog
 * 
 * Diálogo para compartilhar arquivos e pastas
 */

import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useSharing } from '../hooks/useSharing';
import type { ShareRecipient, PermissionLevel } from '../types';

interface ShareDialogProps {
  isOpen: boolean;
  itemId: string;
  itemType: 'file' | 'folder';
  itemName: string;
  onClose: () => void;
  onShareComplete?: () => void;
}

export function ShareDialog({
  isOpen,
  itemId,
  itemType,
  itemName,
  onClose,
  onShareComplete,
}: ShareDialogProps) {
  const [recipients, setRecipients] = useState<ShareRecipient[]>([]);
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState<PermissionLevel>('viewer');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const { shareItem, isProcessing } = useSharing();

  /**
   * Adicionar destinatário
   */
  const handleAddRecipient = () => {
    if (!email.trim()) {
      setError('Email é obrigatório');
      return;
    }

    if (recipients.some((r) => r.email === email)) {
      setError('Este email já foi adicionado');
      return;
    }

    setRecipients([...recipients, { email }]);
    setEmail('');
    setError(null);
  };

  /**
   * Remover destinatário
   */
  const handleRemoveRecipient = (index: number) => {
    setRecipients(recipients.filter((_, i) => i !== index));
  };

  /**
   * Compartilhar
   */
  const handleShare = async () => {
    if (recipients.length === 0) {
      setError('Adicione pelo menos um destinatário');
      return;
    }

    setError(null);

    const success = await shareItem(itemId, itemType, recipients, level);

    if (success) {
      setSuccess(true);
      setRecipients([]);
      setMessage('');
      setLevel('viewer');

      setTimeout(() => {
        setSuccess(false);
        onShareComplete?.();
        onClose();
      }, 2000);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full mx-4">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Compartilhar "{itemName}"
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-6 space-y-4">
          {/* Mensagem de Sucesso */}
          {success && (
            <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <p className="text-sm text-green-700 dark:text-green-200">
                Compartilhado com sucesso!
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

          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email do destinatário
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@example.com"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddRecipient();
                  }
                }}
              />
              <Button
                onClick={handleAddRecipient}
                variant="outline"
                size="sm"
                className="gap-1"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </Button>
            </div>
          </div>

          {/* Nível de Permissão */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nível de acesso
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as PermissionLevel)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option value="viewer">Visualizador (apenas leitura)</option>
              <option value="editor">Editor (pode editar)</option>
              <option value="owner">Proprietário</option>
            </select>
          </div>

          {/* Mensagem */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Mensagem (opcional)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Adicione uma mensagem pessoal..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>

          {/* Lista de Destinatários */}
          {recipients.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Destinatários ({recipients.length})
              </label>
              <div className="space-y-2">
                {recipients.map((recipient, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded"
                  >
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {recipient.email}
                    </span>
                    <button
                      onClick={() => handleRemoveRecipient(index)}
                      className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="flex gap-2 p-6 border-t border-gray-200 dark:border-gray-700">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1"
            disabled={isProcessing}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleShare}
            variant="default"
            className="flex-1"
            disabled={isProcessing || recipients.length === 0}
          >
            {isProcessing ? 'Compartilhando...' : 'Compartilhar'}
          </Button>
        </div>
      </div>
    </div>
  );
}
