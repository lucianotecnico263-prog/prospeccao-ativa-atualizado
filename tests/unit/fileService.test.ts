import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fileService } from '@/modules/files/services/fileService';
import { storageService } from '@/lib/storage';

// Mock do storageService
vi.mock('@/lib/storage', () => ({
  storageService: {
    uploadFile: vi.fn(),
    deleteFile: vi.fn(),
    listFolder: vi.fn(),
  },
}));

// Mock do Logger
vi.mock('@/shared/utils', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
  },
  ResponseUtils: {
    success: vi.fn(),
    error: vi.fn(),
  },
  Errors: {},
}));

describe('FileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve chamar storageService para upload', async () => {
    const mockFile = new File([''], 'test.txt') as any;
    const mockMetadata = { 
      id: '1', 
      name: 'test.txt', 
      size: 100, 
      type: 'file',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    (storageService.uploadFile as any).mockResolvedValue({
      success: true,
      data: mockMetadata
    });

    const result = await fileService.uploadFile(mockFile);

    expect(result.success).toBe(true);
    expect(result.data?.id).toBe('1');
    expect(storageService.uploadFile).toHaveBeenCalledWith(mockFile);
  });

  it('deve retornar erro se storageService falhar', async () => {
    const mockFile = new File([''], 'test.txt') as any;
    (storageService.uploadFile as any).mockResolvedValue({
      success: false,
      error: 'Falha no storage'
    });

    const result = await fileService.uploadFile(mockFile);

    expect(result.success).toBe(false);
    expect(result.error).toBe('Falha no storage');
  });
});
