import { describe, it, expect, vi, beforeEach } from 'vitest';
import { storageService } from '../../src/lib/storage';
import { fileService } from '../../src/modules/files/services/fileService';
import { AppError } from '../../src/shared/utils/errors';

// Mock do storageService
vi.mock('../../src/lib/storage', () => ({
  storageService: {
    uploadFile: vi.fn(),
    downloadFile: vi.fn(),
    deleteFile: vi.fn(),
    renameFile: vi.fn(),
    moveFile: vi.fn(),
    getMetadata: vi.fn(),
  },
}));

describe('FileService - Operações Reais', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('uploadFile', () => {
    it('deve fazer upload de um arquivo com sucesso', async () => {
      const mockFile = new File(['conteudo'], 'teste.txt', { type: 'text/plain' });
      const mockMetadata = {
        id: 'google-drive-id-123',
        name: 'teste.txt',
        size: 1024,
        type: 'document',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.uploadFile as any).mockResolvedValue({
        success: true,
        data: mockMetadata,
      });

      const result = await fileService.uploadFile({
        file: mockFile as any,
        folderId: 'parent-id',
      });

      expect(result.success).toBe(true);
      expect(result.data?.fileId).toBe('google-drive-id-123');
      expect(storageService.uploadFile).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ parentId: 'parent-id', name: 'teste.txt' })
      );
    });

    it('deve retornar erro quando o upload falha na Storage Layer', async () => {
      const mockFile = new File(['conteudo'], 'teste.txt', { type: 'text/plain' });
      
      (storageService.uploadFile as any).mockResolvedValue({
        success: false,
        error: 'Quota exceeded',
      });

      const result = await fileService.uploadFile({
        file: mockFile as any,
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Quota exceeded');
    });
  });

  describe('downloadFile', () => {
    it('deve fazer download de um arquivo com sucesso', async () => {
      const mockBlob = new Blob(['conteudo'], { type: 'text/plain' });
      
      (storageService.downloadFile as any).mockResolvedValue({
        success: true,
        data: mockBlob,
      });

      const result = await fileService.downloadFile('file-id-123');

      expect(result.success).toBe(true);
      expect(result.data).toBeInstanceOf(Blob);
      expect(storageService.downloadFile).toHaveBeenCalledWith('file-id-123');
    });

    it('deve retornar erro quando o arquivo não existe', async () => {
      (storageService.downloadFile as any).mockResolvedValue({
        success: false,
        error: 'File not found',
      });

      const result = await fileService.downloadFile('invalid-id');

      expect(result.success).toBe(false);
      expect(result.error).toBe('File not found');
    });
  });

  describe('deleteFile', () => {
    it('deve deletar um arquivo com sucesso', async () => {
      (storageService.deleteFile as any).mockResolvedValue({
        success: true,
      });

      const result = await fileService.deleteFile('file-id-123');

      expect(result.success).toBe(true);
      expect(storageService.deleteFile).toHaveBeenCalledWith('file-id-123', false);
    });
  });

  describe('renameFile', () => {
    it('deve renomear um arquivo com sucesso', async () => {
      const mockMetadata = {
        id: 'file-id-123',
        name: 'novo-nome.txt',
        type: 'document',
        size: 1024,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (storageService.renameFile as any).mockResolvedValue({
        success: true,
        data: mockMetadata,
      });

      const result = await fileService.renameFile('file-id-123', 'novo-nome.txt');

      expect(result.success).toBe(true);
      expect(result.data?.name).toBe('novo-nome.txt');
      expect(storageService.renameFile).toHaveBeenCalledWith('file-id-123', 'novo-nome.txt');
    });
  });
});
