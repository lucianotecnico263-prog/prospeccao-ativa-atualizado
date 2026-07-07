'use client';

/**
 * Componente VideoPlayer
 * 
 * Player de vídeo profissional com:
 * - Play/Pause
 * - Barra de progresso
 * - Controle de volume
 * - Tela cheia
 * - Velocidade de reprodução
 * - Miniaturas
 */

import React, { useRef, useEffect, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Loader,
  AlertCircle,
} from 'lucide-react';
import { useVideoStore, useVideoControls, useVideoPlayerState } from '../hooks';
import { videoService } from '../services';
import type { VideoFile, VideoPlayerConfig } from '../types';

interface VideoPlayerProps {
  videoId: string;
  config?: VideoPlayerConfig;
  onVideoLoaded?: (video: VideoFile) => void;
  onError?: (error: string) => void;
}

export function VideoPlayer({
  videoId,
  config = {},
  onVideoLoaded,
  onError,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [video, setVideo] = useState<VideoFile | null>(null);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  const { setCurrentVideo, setLoading, setError } = useVideoStore();
  const playerState = useVideoPlayerState();
  const controls = useVideoControls();

  const {
    autoplay = false,
    loop = false,
    controls: showPlayerControls = true,
    preload = 'metadata',
    playbackRates = [0.5, 1, 1.5, 2],
    defaultVolume = 100,
    defaultPlaybackRate = 1,
  } = config;

  /**
   * Carregar vídeo
   */
  useEffect(() => {
    const loadVideo = async () => {
      setLoading(true);
      try {
        const response = await videoService.getVideo(videoId);
        if (response.success && response.data) {
          setVideo(response.data);
          setCurrentVideo(response.data);
          onVideoLoaded?.(response.data);
          setError(null);
        } else {
          const errorMsg = response.error || 'Erro ao carregar vídeo';
          setError(errorMsg);
          onError?.(errorMsg);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
        setError(errorMsg);
        onError?.(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [videoId, setCurrentVideo, setLoading, setError, onVideoLoaded, onError]);

  /**
   * Sincronizar estado do player com o vídeo
   */
  useEffect(() => {
    if (!videoRef.current) return;

    if (playerState.isPlaying) {
      videoRef.current.play().catch(() => {
        // Autoplay pode ser bloqueado pelo navegador
      });
    } else {
      videoRef.current.pause();
    }

    videoRef.current.volume = playerState.volume / 100;
    videoRef.current.playbackRate = playerState.playbackRate;
    videoRef.current.muted = playerState.isMuted;
  }, [playerState.isPlaying, playerState.volume, playerState.playbackRate, playerState.isMuted]);

  /**
   * Manipuladores de eventos do vídeo
   */
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      controls.seek(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      controls.updatePlayerState({ duration: videoRef.current.duration });
    }
  };

  const handlePlay = () => {
    controls.play();
  };

  const handlePause = () => {
    controls.pause();
  };

  const handleEnded = () => {
    controls.pause();
    if (loop && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  };

  const handleError = () => {
    const errorMsg = 'Erro ao reproduzir vídeo';
    setError(errorMsg);
    onError?.(errorMsg);
  };

  /**
   * Mostrar/ocultar controles
   */
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (playerState.isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  /**
   * Tela cheia
   */
  const handleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {
        // Fullscreen pode ser bloqueado
      });
      controls.toggleFullscreen();
    } else {
      document.exitFullscreen();
      controls.toggleFullscreen();
    }
  };

  if (!showPlayerControls) {
    return (
      <div
        ref={containerRef}
        className="w-full bg-black rounded-lg overflow-hidden"
      >
        <video
          ref={videoRef}
          className="w-full h-auto"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={handlePlay}
          onPause={handlePause}
          onEnded={handleEnded}
          onError={handleError}
          preload={preload}
          autoPlay={autoplay}
          loop={loop}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full bg-black rounded-lg overflow-hidden group ${
        playerState.isFullscreen ? 'fixed inset-0 rounded-none z-50' : ''
      }`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => playerState.isPlaying && setShowControls(false)}
    >
      {/* Vídeo */}
      <video
        ref={videoRef}
        src={video?.url}
        className="w-full h-auto"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onError={handleError}
        preload={preload}
        autoPlay={autoplay}
        loop={loop}
        crossOrigin="anonymous"
      />

      {/* Loading */}
      {playerState.isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <Loader className="w-12 h-12 text-white animate-spin" />
        </div>
      )}

      {/* Erro */}
      {playerState.error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="flex flex-col items-center gap-2">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <p className="text-white text-sm">{playerState.error}</p>
          </div>
        </div>
      )}

      {/* Controles */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Barra de Progresso */}
        <div className="mb-4">
          <input
            type="range"
            min="0"
            max={playerState.duration || 0}
            value={playerState.currentTime}
            onChange={(e) => {
              const time = parseFloat(e.target.value);
              controls.seek(time);
              if (videoRef.current) {
                videoRef.current.currentTime = time;
              }
            }}
            className="w-full h-1 bg-gray-600 rounded cursor-pointer hover:h-2 transition-all"
          />
        </div>

        {/* Controles Inferiores */}
        <div className="flex items-center justify-between">
          {/* Botões Esquerda */}
          <div className="flex items-center gap-2">
            {/* Play/Pause */}
            <button
              onClick={() =>
                playerState.isPlaying ? controls.pause() : controls.play()
              }
              className="p-2 text-white hover:bg-white/20 rounded transition-colors"
              title={playerState.isPlaying ? 'Pausar' : 'Reproduzir'}
            >
              {playerState.isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </button>

            {/* Volume */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => controls.toggleMute()}
                className="p-2 text-white hover:bg-white/20 rounded transition-colors"
                title={playerState.isMuted ? 'Desmutar' : 'Mutar'}
              >
                {playerState.isMuted || playerState.volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={playerState.volume}
                onChange={(e) => controls.setVolume(parseInt(e.target.value))}
                className="w-20 h-1 bg-gray-600 rounded cursor-pointer"
              />
            </div>

            {/* Tempo */}
            <span className="text-white text-sm ml-2">
              {formatTime(playerState.currentTime)} / {formatTime(playerState.duration)}
            </span>
          </div>

          {/* Botões Direita */}
          <div className="flex items-center gap-2">
            {/* Velocidade */}
            <select
              value={playerState.playbackRate}
              onChange={(e) => controls.setPlaybackRate(parseFloat(e.target.value))}
              className="px-2 py-1 bg-white/20 text-white rounded text-sm"
            >
              {playbackRates.map((rate) => (
                <option key={rate} value={rate}>
                  {rate}x
                </option>
              ))}
            </select>

            {/* Tela Cheia */}
            <button
              onClick={handleFullscreen}
              className="p-2 text-white hover:bg-white/20 rounded transition-colors"
              title={playerState.isFullscreen ? 'Sair de tela cheia' : 'Tela cheia'}
            >
              {playerState.isFullscreen ? (
                <Minimize className="w-5 h-5" />
              ) : (
                <Maximize className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Formata tempo em segundos para MM:SS
 */
function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
