'use client';

/**
 * Componente UploadArea
 * 
 * Área de upload com suporte a:
 * - Upload individual
 * - Upload múltiplo
 * - Barra de progresso
 * - Tratamento de erros
 * - Drag and drop
 */

import React, { useState, useRef } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useUploadManager } from '../hooks';
import { fileService } from '../services';
import type { UploadRequest } from '../types';
import type { File as FileType } from '@/shared/types';

interface UploadAreaProps {
  folderId?: string;
  onUploadComplete?: (fileIds: string[]) => void;
  onError?: (error: string) => void;
  maxFileSize?: number; // em bytes
  acceptedMimeTypes?: string[];
}

export function UploadArea({
  folderId,
  onUploadComplete,
  onError,
  maxFileSize = 5 * 1024 * 1024 * 1024, // 5GB padrão
  acceptedMimeTypes = [],
}: UploadAreaProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addUploadProgress, removeUpload, setError: setStoreError } =
    useUploadManager();

  /**
   * Validar arquivo
   */
  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize) {
      return `Arquivo ${file.name} excede o tamanho máximo de ${(maxFileSize / 1024 / 1024 / 1024).toFixed(2)}GB`;
    }

    if (acceptedMimeTypes.length > 0 && !acceptedMimeTypes.includes(file.type)) {
      return `Tipo de arquivo ${file.type} não é permitido`;
    }

    return null;
  };

  /**
   * Processar arquivos para upload
   */
  const handleFiles = async (files: FileList) => {
    setError(null);
    const uploadedFileIds: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validar arquivo
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        onError?.(validationError);
        continue;
      }

      try {
        // Fazer upload usando o arquivo real do browser
        const uploadRequest: UploadRequest = {
          file: file as any, // Passando o Blob/File real do browser
          folderId,
          onProgress: (progress) => {
            addUploadProgress(file.name, progress.progress);
          },
        };

        const response = await fileService.uploadFile(uploadRequest);

        if (response.success && response.fileId) {
          uploadedFileIds.push(response.fileId);
          removeUpload(file.name);
        } else {
          const errorMsg = response.error || 'Erro ao fazer upload';
          setError(errorMsg);
          onError?.(errorMsg);
          removeUpload(file.name);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
        setError(errorMsg);
        onError?.(errorMsg);
        removeUpload(file.name);
      }
    }

    if (uploadedFileIds.length > 0) {
      onUploadComplete?.(uploadedFileIds);
    }

    // Limpar input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * Manipuladores de drag and drop
   */
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const { files } = e.dataTransfer;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  /**
   * Manipulador de clique no input
   */
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Manipulador de mudança no input
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { files } = e.target;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  return (
    <div className="space-y-4">
      {/* Área de Drop */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          relative p-8 border-2 border-dashed rounded-lg cursor-pointer
          transition-all duration-200 ease-in-out
          ${
            isDragging
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleInputChange}
          className="hidden"
          accept={acceptedMimeTypes.length > 0 ? acceptedMimeTypes.join(',') : undefined}
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <Upload
            className={`w-12 h-12 ${
              isDragging
                ? 'text-blue-500'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          />
          <div className="text-center">
            <p className="font-semibold text-gray-700 dark:text-gray-300">
              Arraste arquivos aqui
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              ou clique para selecionar
            </p>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Máximo {(maxFileSize / 1024 / 1024 / 1024).toFixed(2)}GB por arquivo
          </p>
        </div>
      </div>

      {/* Mensagem de Erro */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
        </div>
      )}
    </div>
  );
}
