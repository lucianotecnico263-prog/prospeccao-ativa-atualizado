'use client';

/**
 * Hook useVideoPlayer
 * 
 * Gerencia o estado do player de vídeo usando Zustand
 */

import { create } from 'zustand';
import type {
  VideoFile,
  VideoPlayerState,
  VideoPlayerControls,
  VideoPlaylist,
  VideoWatchHistory,
  VideoStoreState,
  VideoStoreActions,
} from '../types';

type VideoStore = VideoStoreState & VideoStoreActions;

const initialPlayerState: VideoPlayerState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 100,
  isMuted: false,
  isFullscreen: false,
  isLoading: false,
  playbackRate: 1,
};

export const useVideoStore = create<VideoStore>((set) => ({
  // Estado inicial
  currentVideo: null,
  playerState: initialPlayerState,
  playlist: null,
  watchHistory: [],
  isLoading: false,
  error: null,

  // Ações
  setCurrentVideo: (video) =>
    set({
      currentVideo: video,
      playerState: { ...initialPlayerState, duration: video?.duration || 0 },
    }),

  updatePlayerState: (state) =>
    set((current) => ({
      playerState: { ...current.playerState, ...state },
    })),

  setPlaylist: (playlist) =>
    set({
      playlist,
    }),

  addToWatchHistory: (item) =>
    set((state) => ({
      watchHistory: [item, ...state.watchHistory],
    })),

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),

  reset: () =>
    set({
      currentVideo: null,
      playerState: initialPlayerState,
      playlist: null,
      error: null,
    }),
}));

/**
 * Hook para controlar o player de vídeo
 */
export function useVideoControls(): VideoPlayerControls {
  const { updatePlayerState, playerState } = useVideoStore();

  return {
    play: () => updatePlayerState({ isPlaying: true }),
    pause: () => updatePlayerState({ isPlaying: false }),
    seek: (time) => updatePlayerState({ currentTime: time }),
    setVolume: (volume) => updatePlayerState({ volume }),
    toggleMute: () =>
      updatePlayerState({ isMuted: !playerState.isMuted }),
    toggleFullscreen: () =>
      updatePlayerState({ isFullscreen: !playerState.isFullscreen }),
    setPlaybackRate: (rate) => updatePlayerState({ playbackRate: rate }),
  };
}

/**
 * Hook para obter estado do player
 */
export function useVideoPlayerState() {
  return useVideoStore((state) => state.playerState);
}

/**
 * Hook para obter vídeo atual
 */
export function useCurrentVideo() {
  return useVideoStore((state) => state.currentVideo);
}

/**
 * Hook para obter playlist
 */
export function usePlaylist() {
  return useVideoStore((state) => state.playlist);
}

/**
 * Hook para obter histórico de visualização
 */
export function useWatchHistory() {
  return useVideoStore((state) => state.watchHistory);
}
