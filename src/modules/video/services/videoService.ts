/**
 * Serviço de Gerenciamento de Vídeos
 * 
 * Responsável por operações com vídeos:
 * - Carregar vídeos
 * - Obter metadados
 * - Gerar miniaturas
 * - Gerenciar histórico de visualização
 * 
 * Preparado para futuras integrações com Google Drive
 */

import type {
  VideoFile,
  VideoMetadata,
  VideoThumbnail,
  VideoWatchHistory,
  VideoSource,
  VideoServiceResponse,
} from '../types';
import { delay } from '@/shared/utils';
import { GoogleDriveVideoSource } from './googleDriveVideoSource';

/**
 * Simula um ID único para vídeos
 */
function generateVideoId(): string {
  return `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Interface abstrata para fonte de vídeo
 * Permite diferentes implementações (local, Google Drive, etc.)
 */
interface IVideoSource {
  getVideo(id: string): Promise<VideoFile | null>;
  listVideos(): Promise<VideoFile[]>;
  getMetadata(id: string): Promise<VideoMetadata | null>;
  getThumbnail(id: string, timestamp?: number): Promise<VideoThumbnail | null>;
}

/**
 * Implementação local de fonte de vídeo (mock)
 */
class LocalVideoSource implements IVideoSource {
  private mockVideos: Map<string, VideoFile> = new Map();

  constructor() {
    // Inicializar com vídeos de exemplo
    this.initializeMockVideos();
  }

  private initializeMockVideos() {
    const mockVideo: VideoFile = {
      id: 'video_demo_001',
      name: 'Demonstração do Prospecção Ativa',
      url: '/videos/demo.mp4',
      mimeType: 'video/mp4',
      duration: 300, // 5 minutos
      width: 1920,
      height: 1080,
      thumbnail: '/videos/demo-thumb.jpg',
      fileSize: 50 * 1024 * 1024, // 50MB
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.mockVideos.set(mockVideo.id, mockVideo);
  }

  async getVideo(id: string): Promise<VideoFile | null> {
    await delay(100); // Simular latência
    return this.mockVideos.get(id) || null;
  }

  async listVideos(): Promise<VideoFile[]> {
    await delay(100);
    return Array.from(this.mockVideos.values());
  }

  async getMetadata(id: string): Promise<VideoMetadata | null> {
    const video = await this.getVideo(id);
    if (!video) return null;

    return {
      id: video.id,
      title: video.name,
      duration: video.duration,
      width: video.width,
      height: video.height,
      bitrate: 5000, // kbps
      codec: 'h264',
      fps: 30,
    };
  }

  async getThumbnail(
    id: string,
    timestamp?: number
  ): Promise<VideoThumbnail | null> {
    const video = await this.getVideo(id);
    if (!video) return null;

    return {
      url: video.thumbnail || '/videos/default-thumb.jpg',
      timestamp: timestamp || 0,
      width: 320,
      height: 180,
    };
  }
}

/**
 * Serviço de Gerenciamento de Vídeos
 * 
 * Nota: Atualmente usa LocalVideoSource (mock).
 * Pode ser facilmente estendido para suportar Google Drive.
 */
class VideoService {
  private videoSource: IVideoSource;
  private watchHistory: Map<string, VideoWatchHistory> = new Map();

  constructor(videoSource?: IVideoSource) {
    // Na Sprint 17, o padrão passa a ser o GoogleDriveVideoSource
    this.videoSource = videoSource || new GoogleDriveVideoSource();
  }

  /**
   * Obter vídeo por ID
   */
  async getVideo(videoId: string): Promise<VideoServiceResponse<VideoFile>> {
    try {
      const video = await this.videoSource.getVideo(videoId);
      if (!video) {
        return {
          success: false,
          error: 'Vídeo não encontrado',
        };
      }
      return {
        success: true,
        data: video,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter vídeo',
      };
    }
  }

  /**
   * Listar todos os vídeos
   */
  async listVideos(): Promise<VideoServiceResponse<VideoFile[]>> {
    try {
      const videos = await this.videoSource.listVideos();
      return {
        success: true,
        data: videos,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao listar vídeos',
      };
    }
  }

  /**
   * Obter metadados do vídeo
   */
  async getMetadata(videoId: string): Promise<VideoServiceResponse<VideoMetadata>> {
    try {
      const metadata = await this.videoSource.getMetadata(videoId);
      if (!metadata) {
        return {
          success: false,
          error: 'Metadados não encontrados',
        };
      }
      return {
        success: true,
        data: metadata,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Erro ao obter metadados',
      };
    }
  }

  /**
   * Obter miniatura do vídeo
   */
  async getThumbnail(
    videoId: string,
    timestamp?: number
  ): Promise<VideoServiceResponse<VideoThumbnail>> {
    try {
      const thumbnail = await this.videoSource.getThumbnail(videoId, timestamp);
      if (!thumbnail) {
        return {
          success: false,
          error: 'Miniatura não encontrada',
        };
      }
      return {
        success: true,
        data: thumbnail,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Erro ao obter miniatura',
      };
    }
  }

  /**
   * Adicionar ao histórico de visualização
   */
  async addToWatchHistory(
    videoId: string,
    userId: string,
    lastWatchedAt: number,
    duration: number
  ): Promise<VideoServiceResponse<VideoWatchHistory>> {
    try {
      const historyId = `history_${videoId}_${userId}`;
      const history: VideoWatchHistory = {
        id: historyId,
        videoId,
        userId,
        lastWatchedAt,
        watchedAt: new Date(),
        duration,
      };

      this.watchHistory.set(historyId, history);

      return {
        success: true,
        data: history,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Erro ao adicionar ao histórico',
      };
    }
  }

  /**
   * Obter histórico de visualização
   */
  async getWatchHistory(
    userId: string
  ): Promise<VideoServiceResponse<VideoWatchHistory[]>> {
    try {
      const history = Array.from(this.watchHistory.values()).filter(
        (h) => h.userId === userId
      );

      return {
        success: true,
        data: history,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Erro ao obter histórico',
      };
    }
  }

  /**
   * Limpar histórico de visualização
   */
  async clearWatchHistory(userId: string): Promise<VideoServiceResponse<void>> {
    try {
      const keysToDelete = Array.from(this.watchHistory.entries())
        .filter(([_, h]) => h.userId === userId)
        .map(([key]) => key);

      keysToDelete.forEach((key) => this.watchHistory.delete(key));

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Erro ao limpar histórico',
      };
    }
  }

  /**
   * Trocar fonte de vídeo (para futuras integrações)
   */
  setVideoSource(source: IVideoSource) {
    this.videoSource = source;
  }
}

/**
 * Instância singleton do serviço de vídeos
 */
export const videoService = new VideoService();

/**
 * Exportar interface para permitir extensões
 */
export type { IVideoSource };
