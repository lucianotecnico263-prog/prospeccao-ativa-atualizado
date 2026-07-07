'use client';

/**
 * Componente VideoInfo
 * 
 * Exibe informações do vídeo:
 * - Título
 * - Duração
 * - Resolução
 * - Tamanho
 * - Data de criação
 */

import React from 'react';
import { Clock, HardDrive, Monitor, Calendar } from 'lucide-react';
import { useCurrentVideo } from '../hooks';
import { formatBytes, formatDate } from '@/shared/utils';

interface VideoInfoProps {
  className?: string;
}

export function VideoInfo({ className = '' }: VideoInfoProps) {
  const video = useCurrentVideo();

  if (!video) {
    return null;
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg p-6 ${className}`}>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
        {video.name}
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {/* Duração */}
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-blue-500" />
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Duração</p>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {formatDuration(video.duration)}
            </p>
          </div>
        </div>

        {/* Resolução */}
        <div className="flex items-center gap-3">
          <Monitor className="w-5 h-5 text-green-500" />
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Resolução</p>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {video.width}x{video.height}
            </p>
          </div>
        </div>

        {/* Tamanho */}
        <div className="flex items-center gap-3">
          <HardDrive className="w-5 h-5 text-purple-500" />
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Tamanho</p>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {formatBytes(video.fileSize)}
            </p>
          </div>
        </div>

        {/* Data */}
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-orange-500" />
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Criado em</p>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {formatDate(video.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* MIME Type */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400">Tipo de arquivo</p>
        <p className="font-mono text-sm text-gray-900 dark:text-gray-100">
          {video.mimeType}
        </p>
      </div>
    </div>
  );
}

/**
 * Formata duração em segundos para HH:MM:SS
 */
function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
