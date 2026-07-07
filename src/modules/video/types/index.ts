/**
 * Tipos específicos do módulo Video
 * Estes tipos estendem e complementam os tipos compartilhados
 */

// ============================================
// Video Types
// ============================================

export interface VideoFile {
  id: string;
  name: string;
  url: string; // URL do vídeo (local ou Google Drive)
  mimeType: string;
  duration: number; // em segundos
  width: number;
  height: number;
  thumbnail?: string; // URL da miniatura
  fileSize: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoMetadata {
  id: string;
  title: string;
  description?: string;
  duration: number;
  width: number;
  height: number;
  bitrate?: number;
  codec?: string;
  fps?: number;
}

export interface VideoPlayerState {
  isPlaying: boolean;
  currentTime: number; // em segundos
  duration: number;
  volume: number; // 0-100
  isMuted: boolean;
  isFullscreen: boolean;
  isLoading: boolean;
  error?: string;
  playbackRate: number; // 0.5, 1, 1.5, 2
}

export interface VideoPlayerControls {
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleFullscreen: () => void;
  setPlaybackRate: (rate: number) => void;
}

export interface VideoSource {
  url: string;
  type: 'local' | 'google-drive' | 'external';
  mimeType?: string;
}

export interface VideoThumbnail {
  url: string;
  timestamp?: number; // em segundos
  width?: number;
  height?: number;
}

export interface VideoPlaylistItem {
  id: string;
  videoId: string;
  title: string;
  duration: number;
  thumbnail?: string;
  order: number;
}

export interface VideoPlaylist {
  id: string;
  name: string;
  description?: string;
  items: VideoPlaylistItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoWatchHistory {
  id: string;
  videoId: string;
  userId: string;
  lastWatchedAt: number; // em segundos
  watchedAt: Date;
  duration: number;
}

export interface VideoPlayerConfig {
  autoplay?: boolean;
  loop?: boolean;
  controls?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  playbackRates?: number[];
  defaultVolume?: number;
  defaultPlaybackRate?: number;
}

export interface VideoLoadEvent {
  videoId: string;
  timestamp: Date;
  duration: number;
}

export interface VideoPlayEvent {
  videoId: string;
  timestamp: Date;
  currentTime: number;
}

export interface VideoPauseEvent {
  videoId: string;
  timestamp: Date;
  currentTime: number;
}

export interface VideoSeekEvent {
  videoId: string;
  timestamp: Date;
  fromTime: number;
  toTime: number;
}

export interface VideoErrorEvent {
  videoId: string;
  timestamp: Date;
  error: string;
  code?: string;
}

// ============================================
// Video Store Types
// ============================================

export interface VideoStoreState {
  currentVideo: VideoFile | null;
  playerState: VideoPlayerState;
  playlist: VideoPlaylist | null;
  watchHistory: VideoWatchHistory[];
  isLoading: boolean;
  error: string | null;
}

export interface VideoStoreActions {
  setCurrentVideo: (video: VideoFile | null) => void;
  updatePlayerState: (state: Partial<VideoPlayerState>) => void;
  setPlaylist: (playlist: VideoPlaylist | null) => void;
  addToWatchHistory: (item: VideoWatchHistory) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

// ============================================
// Video Service Response Types
// ============================================

export interface VideoServiceResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
