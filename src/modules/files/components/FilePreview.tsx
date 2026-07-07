'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileText, 
  Image as ImageIcon, 
  File as FileIcon, 
  Loader, 
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { storageService } from '@/lib/storage';
import { FileType } from '@/lib/storage/types';
import type { FileMetadata } from '@/lib/storage/types';
import { VideoPlayer } from '@/modules/video/components/VideoPlayer';
import { logger } from '@/shared/utils/logger';

interface FilePreviewProps {
  fileId: string;
  onClose: () => void;
}

/**
 * Componente de Preview de Arquivos
 * Suporta: Imagens, PDFs, Texto, Vídeos e Google Workspace (Docs/Sheets)
 */
export function FilePreview({ fileId, onClose }: FilePreviewProps) {
  const [file, setFile] = useState<FileMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [webViewLink, setWebViewLink] = useState<string | null>(null);

  useEffect(() => {
    const loadFile = async () => {
      setIsLoading(true);
      try {
        const response = await storageService.getMetadata(fileId);
        if (response.success && response.data) {
          setFile(response.data);
          
          // Se for Workspace, obter o link de visualização
          if (
            response.data.type === FileType.DOCUMENT || 
            response.data.type === FileType.SPREADSHEET
          ) {
            const linkRes = await storageService.getWebViewLink(fileId);
            if (linkRes.success) {
              setWebViewLink(linkRes.data || null);
            }
          }
        } else {
          setError(response.error || 'Erro ao carregar arquivo');
        }
      } catch (err) {
        setError('Erro interno ao carregar preview');
        logger.error(`Erro no preview do arquivo ${fileId}`, 'FilePreview', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadFile();
  }, [fileId]);

  /**
   * Renderizar conteúdo baseado no tipo
   */
  const renderContent = () => {
    if (!file) return null;

    const previewUrl = storageService.getPreviewUrl(file.id);

    switch (file.type) {
      case FileType.IMAGE:
        return (
          <div className="flex items-center justify-center w-full h-full p-4">
            <img 
              src={previewUrl} 
              alt={file.name} 
              className="max-w-full max-h-full object-contain rounded shadow-lg" 
            />
          </div>
        );

      case FileType.PDF:
        return (
          <iframe 
            src={`${previewUrl}#toolbar=0`} 
            className="w-full h-full border-none"
            title={file.name}
          />
        );

      case FileType.VIDEO:
        return (
          <div className="flex items-center justify-center w-full h-full p-4">
            <div className="w-full max-w-4xl aspect-video">
              <VideoPlayer videoId={file.id} />
            </div>
          </div>
        );

      case FileType.DOCUMENT:
      case FileType.SPREADSHEET:
        if (webViewLink) {
          return (
            <div className="flex flex-col w-full h-full">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-500">Visualizando via Google Workspace</span>
                <a 
                  href={webViewLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
                >
                  Abrir no Google <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <iframe 
                src={webViewLink.replace('/view', '/preview')} 
                className="w-full flex-1 border-none"
                title={file.name}
              />
            </div>
          );
        }
        return (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <FileText className="w-16 h-16 text-gray-400" />
            <p className="text-gray-600 dark:text-gray-400">
              Não foi possível carregar o link de visualização do Google Workspace.
            </p>
            {file.metadata?.webViewLink && (
              <a 
                href={file.metadata.webViewLink as string} 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Abrir no Google Drive
              </a>
            )}
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <FileIcon className="w-16 h-16 text-gray-400" />
            <p className="text-gray-600 dark:text-gray-400">
              Visualização não disponível para este tipo de arquivo.
            </p>
            <button 
              onClick={() => window.open(previewUrl, '_blank')}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Tentar abrir em nova aba
            </button>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded">
            {file?.type === FileType.IMAGE ? <ImageIcon className="w-5 h-5 text-blue-600" /> : <FileText className="w-5 h-5 text-blue-600" />}
          </div>
          <div className="flex flex-col overflow-hidden">
            <h3 className="font-medium text-gray-900 dark:text-white truncate">
              {isLoading ? 'Carregando...' : file?.name}
            </h3>
            {file && (
              <span className="text-xs text-gray-500 truncate">
                {file.mimeType} • {(file.size / 1024).toFixed(1)} KB
              </span>
            )}
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 relative overflow-hidden bg-gray-50 dark:bg-black/20">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <Loader className="w-10 h-10 text-blue-600 animate-spin" />
            <span className="text-sm text-gray-500">Preparando visualização...</span>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <p className="text-gray-900 dark:text-white font-medium">{error}</p>
            <button 
              onClick={onClose}
              className="mt-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              Fechar
            </button>
          </div>
        ) : (
          renderContent()
        )}
      </div>
    </div>
  );
}
