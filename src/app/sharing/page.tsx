'use client';

/**
 * Página de Compartilhamento
 * 
 * Demonstra a funcionalidade do módulo Sharing
 */

import React, { useState } from 'react';
import {
  ShareDialog,
  PermissionsList,
  PublicLinkManager,
} from '@/modules/sharing/components';
import { Button } from '@/shared/components/ui/button';
import { Share2 } from 'lucide-react';

export default function SharingPage() {
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState({
    id: 'file_demo_001',
    type: 'file' as const,
    name: 'Documento Importante.pdf',
  });

  const handleOpenShareDialog = () => {
    setShowShareDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Compartilhamento de Arquivos
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Compartilhe arquivos e pastas com controle de permissões
        </p>
      </div>

      {/* Seletor de Item */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Item Selecionado
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {selectedItem.name}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Tipo: {selectedItem.type === 'file' ? 'Arquivo' : 'Pasta'}
            </p>
          </div>
          <Button
            onClick={handleOpenShareDialog}
            variant="default"
            className="gap-2"
          >
            <Share2 className="w-4 h-4" />
            Compartilhar
          </Button>
        </div>
      </div>

      {/* Grid de Componentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Permissões */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Permissões
          </h2>
          <PermissionsList itemId={selectedItem.id} />
        </div>

        {/* Links Públicos */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Links Públicos
          </h2>
          <PublicLinkManager
            itemId={selectedItem.id}
            itemType={selectedItem.type}
          />
        </div>
      </div>

      {/* Instruções */}
      <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-3">
          Recursos de Compartilhamento
        </h2>
        <ul className="space-y-2 text-sm text-green-800 dark:text-green-200">
          <li>✓ Compartilhar com usuários específicos</li>
          <li>✓ Controle de permissões (Visualizador, Editor, Proprietário)</li>
          <li>✓ Geração de links públicos</li>
          <li>✓ Revogação de acesso</li>
          <li>✓ Histórico de compartilhamento</li>
          <li>✓ Cópia de links para clipboard</li>
        </ul>
      </div>

      {/* Diálogo de Compartilhamento */}
      <ShareDialog
        isOpen={showShareDialog}
        itemId={selectedItem.id}
        itemType={selectedItem.type}
        itemName={selectedItem.name}
        onClose={() => setShowShareDialog(false)}
      />
    </div>
  );
}
