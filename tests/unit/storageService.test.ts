import { describe, it, expect, vi, beforeEach } from 'vitest';
import { storageService } from '@/lib/storage';
import { getStorageProvider } from '@/lib/storage/StorageFactory';

// Mock do StorageFactory
vi.mock('@/lib/storage/StorageFactory', () => ({
  getStorageProvider: vi.fn(),
}));

// Mock do Logger
vi.mock('@/shared/utils', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
  Errors: {
    Storage: vi.fn((msg) => new Error(msg)),
  },
}));

describe('StorageService', () => {
  const mockProvider = {
    uploadFile: vi.fn(),
    deleteFile: vi.fn(),
    getMetadata: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (getStorageProvider as any).mockReturnValue(mockProvider);
  });

  it('deve fazer upload de arquivo com sucesso', async () => {
    const mockFile = new File(['content'], 'test.txt', { type: 'text/plain' });
    const mockMetadata = { id: '123', name: 'test.txt' };
    mockProvider.uploadFile.mockResolvedValue(mockMetadata);

    const result = await storageService.uploadFile(mockFile);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(mockMetadata);
    expect(mockProvider.uploadFile).toHaveBeenCalledWith(mockFile, undefined);
  });

  it('deve tratar erro no upload de arquivo', async () => {
    const mockFile = new File(['content'], 'test.txt', { type: 'text/plain' });
    mockProvider.uploadFile.mockRejectedValue(new Error('Upload failed'));

    const result = await storageService.uploadFile(mockFile);

    expect(result.success).toBe(false);
    expect(result.error).toBe('Upload failed');
  });

  it('deve deletar arquivo com sucesso', async () => {
    mockProvider.deleteFile.mockResolvedValue(undefined);

    const result = await storageService.deleteFile('123');

    expect(result.success).toBe(true);
    expect(mockProvider.deleteFile).toHaveBeenCalledWith('123', false);
  });
});
