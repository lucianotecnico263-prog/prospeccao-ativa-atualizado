import { describe, it, expect, vi, beforeEach } from 'vitest';
import { storageService } from '@/lib/storage';
import { FileType } from '@/lib/storage/types';

// Mock do logger
vi.mock('@/shared/utils/logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

describe('File Preview and Streaming (Sprint 17)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve retornar a URL de streaming correta para vídeos', () => {
    const fileId = 'video-123';
    const streamUrl = storageService.getStreamUrl(fileId);
    
    expect(streamUrl).toBe(`/api/files/${fileId}/stream`);
  });

  it('deve retornar a URL de preview correta para arquivos', () => {
    const fileId = 'file-123';
    const previewUrl = storageService.getPreviewUrl(fileId);
    
    expect(previewUrl).toBe(`/api/files/${fileId}/preview`);
  });

  it('deve obter o link de visualização do Workspace com sucesso', async () => {
    const fileId = 'doc-123';
    const mockLink = 'https://docs.google.com/document/d/doc-123/view';
    
    // Mock do provider interno
    const mockProvider = {
      getWebViewLink: vi.fn().mockResolvedValue(mockLink),
    };
    
    vi.spyOn(storageService as any, 'getProvider').mockReturnValue(mockProvider);

    const response = await storageService.getWebViewLink(fileId);
    
    expect(response.success).toBe(true);
    expect(response.data).toBe(mockLink);
    expect(mockProvider.getWebViewLink).toHaveBeenCalledWith(fileId);
  });

  it('deve tratar erro ao obter link de visualização do Workspace', async () => {
    const fileId = 'doc-123';
    
    const mockProvider = {
      getWebViewLink: vi.fn().mockRejectedValue(new Error('Falha na API')),
    };
    
    vi.spyOn(storageService as any, 'getProvider').mockReturnValue(mockProvider);

    const response = await storageService.getWebViewLink(fileId);
    
    expect(response.success).toBe(false);
    expect(response.error).toBe('Falha na API');
  });
});
