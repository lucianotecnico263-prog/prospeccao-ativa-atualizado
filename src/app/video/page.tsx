'use client';

/**
 * Página de Player de Vídeo
 * 
 * Demonstra a funcionalidade do módulo Video
 */

import React from 'react';
import { VideoPlayer, VideoInfo } from '@/modules/video/components';

export default function VideoPage() {
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Player de Vídeo
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Reproduza vídeos com controles profissionais
        </p>
      </div>

      {/* Conteúdo Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Player */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
            <VideoPlayer
              videoId="video_demo_001"
              config={{
                autoplay: false,
                controls: true,
                preload: 'metadata',
                playbackRates: [0.5, 1, 1.5, 2],
                defaultVolume: 100,
              }}
              onError={(error) => console.error('Erro ao reproduzir vídeo:', error)}
            />
          </div>
        </div>

        {/* Informações */}
        <div className="lg:col-span-1">
          <VideoInfo />
        </div>
      </div>

      {/* Instruções */}
      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
          Recursos do Player
        </h2>
        <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li>✓ Play / Pause</li>
          <li>✓ Barra de progresso interativa</li>
          <li>✓ Controle de volume</li>
          <li>✓ Velocidade de reprodução (0.5x, 1x, 1.5x, 2x)</li>
          <li>✓ Tela cheia</li>
          <li>✓ Miniaturas e informações do vídeo</li>
          <li>✓ Tratamento de erros</li>
        </ul>
      </div>
    </div>
  );
}
