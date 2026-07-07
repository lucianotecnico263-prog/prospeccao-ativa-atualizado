/**
 * Interface Pública do Módulo Video
 * 
 * Este arquivo define o contrato público do módulo Video.
 * Outros módulos devem importar apenas deste arquivo.
 * Implementações internas não devem ser acessadas diretamente.
 */

// Tipos
export type {
  VideoFile,
  VideoMetadata,
  VideoPlayerState,
  VideoPlayerControls,
  VideoSource,
  VideoThumbnail,
  VideoPlaylistItem,
  VideoPlaylist,
  VideoWatchHistory,
  VideoPlayerConfig,
  VideoLoadEvent,
  VideoPlayEvent,
  VideoPauseEvent,
  VideoSeekEvent,
  VideoErrorEvent,
  VideoStoreState,
  VideoStoreActions,
  VideoServiceResponse,
} from './types';

// Hooks
export {
  useVideoStore,
  useVideoControls,
  useVideoPlayerState,
  useCurrentVideo,
  usePlaylist,
  useWatchHistory,
} from './hooks';

// Serviços
export {
  videoService,
} from './services';

export type { IVideoSource } from './services';

// Componentes
export {
  VideoPlayer,
  VideoInfo,
} from './components';
