'use client';

/**
 * Componente UploadProgress
 * 
 * Exibe progresso de uploads em tempo real
 */

import React from 'react';
import { X, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { useUploadManager } from '../hooks';
import type { UploadProgress as UploadProgressType } from '../types';

interface UploadProgressProps {
  onRemove?: (fileId: string) => void;
}

export function UploadProgress({ onRemove }: UploadProgressProps) {
  const { getAllUploads, removeUpload } = useUploadManager();
  const uploads = getAllUploads();

  if (uploads.length === 0) {
    return null;
  }

  const handleRemove = (fileId: string) => {
    removeUpload(fileId);
    onRemove?.(fileId);
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 max-w-[calc(100vw-2rem)] space-y-2 z-50">
      {uploads.map((upload) => (
        <UploadProgressItem
          key={upload.fileId}
          upload={upload}
          onRemove={() => handleRemove(upload.fileId)}
        />
      ))}
    </div>
  );
}

interface UploadProgressItemProps {
  upload: UploadProgressType;
  onRemove: () => void;
}

function UploadProgressItem({ upload, onRemove }: UploadProgressItemProps) {
  const isCompleted = upload.status === 'completed';
  const isError = upload.status === 'error';
  const isUploading = upload.status === 'uploading';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 border border-gray-200 dark:border-gray-700">
      {/* Cabeçalho */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isCompleted && (
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
          )}
          {isError && (
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          )}
          {isUploading && (
            <Loader className="w-5 h-5 text-blue-500 animate-spin flex-shrink-0" />
          )}
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
            {upload.fileName}
          </span>
        </div>
        <button
          onClick={onRemove}
          className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Barra de Progresso */}
      {!isError && (
        <div className="mb-2">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isCompleted
                  ? 'bg-green-500'
                  : 'bg-blue-500'
              }`}
              style={{ width: `${upload.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Informações */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500 dark:text-gray-400">
          {isCompleted && 'Concluído'}
          {isError && `Erro: ${upload.error}`}
          {isUploading && `${upload.progress}%`}
        </span>
        {upload.uploadedBytes && upload.totalBytes && (
          <span className="text-gray-500 dark:text-gray-400">
            {formatBytes(upload.uploadedBytes)} / {formatBytes(upload.totalBytes)}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Formata bytes para formato legível
 */
function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
