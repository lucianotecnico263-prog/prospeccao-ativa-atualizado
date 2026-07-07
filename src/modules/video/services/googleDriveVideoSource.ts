import type { IVideoSource } from './videoService';
import type { VideoFile, VideoMetadata, VideoThumbnail } from '../types';
import { storageService } from '@/lib/storage';
import { FileType } from '@/lib/storage/types';
import { logger } from '@/shared/utils/logger';

/**
 * Implementação de IVideoSource para Google Drive
 */
export class GoogleDriveVideoSource implements IVideoSource {
  /**
   * Obter vídeo por ID do Google Drive
   */
  async getVideo(id: string): Promise<VideoFile | null> {
    try {
      const response = await storageService.getMetadata(id);
      
      if (!response.success || !response.data) {
        return null;
      }

      const metadata = response.data;

      // Verificar se é um vídeo
      if (metadata.type !== FileType.VIDEO) {
        logger.warn(`Tentativa de carregar arquivo que não é vídeo como vídeo: ${id}`);
        return null;
      }

      return {
        id: metadata.id,
        name: metadata.name,
        url: storageService.getStreamUrl(metadata.id),
        mimeType: metadata.mimeType,
        size: metadata.size,
        duration: (metadata.metadata?.duration as number) || 0,
        width: (metadata.metadata?.width as number) || 1920,
        height: (metadata.metadata?.height as number) || 1080,
        thumbnail: (metadata.metadata?.thumbnailLink as string) || undefined,
        createdAt: metadata.createdAt,
        updatedAt: metadata.updatedAt,
      };
    } catch (error) {
      logger.error(`Erro ao obter vídeo do Google Drive: ${id}`, 'GoogleDriveVideoSource', error);
      return null;
    }
  }

  /**
   * Listar vídeos do Google Drive (apenas para o módulo de vídeo)
   */
  async listVideos(): Promise<VideoFile[]> {
    try {
      // Nota: Na Sprint 17, focamos em abrir vídeos específicos.
      // A listagem global de vídeos pode ser implementada via search.
      const response = await storageService.search({
        query: '',
        fileType: FileType.VIDEO,
        maxResults: 50,
      });

      if (!response.success || !response.data) {
        return [];
      }

      const videos: VideoFile[] = [];
      for (const item of response.data.items) {
        const video = await this.getVideo(item.id);
        if (video) videos.push(video);
      }

      return videos;
    } catch (error) {
      logger.error('Erro ao listar vídeos do Google Drive', 'GoogleDriveVideoSource', error);
      return [];
    }
  }

  /**
   * Obter metadados avançados do vídeo
   */
  async getMetadata(id: string): Promise<VideoMetadata | null> {
    const video = await this.getVideo(id);
    if (!video) return null;

    return {
      id: video.id,
      title: video.name,
      duration: video.duration,
      width: video.width,
      height: video.height,
      bitrate: 0,
      codec: 'unknown',
      fps: 0,
    };
  }

  /**
   * Obter miniatura do vídeo
   */
  async getThumbnail(id: string, timestamp?: number): Promise<VideoThumbnail | null> {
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
