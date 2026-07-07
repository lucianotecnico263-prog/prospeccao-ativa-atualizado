import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GoogleDriveProvider } from '@/lib/storage/providers/google-drive/GoogleDriveProvider';
import { GoogleDriveClient } from '@/lib/storage/providers/google-drive/client';
import { StorageProviderType } from '@/lib/storage/types';

// Mock do GoogleDriveClient
vi.mock('@/lib/storage/providers/google-drive/client', () => {
  return {
    GoogleDriveClient: vi.fn().mockImplementation(() => {
      return {
        validateConnection: vi.fn().mockResolvedValue(true),
        isAuthenticated: vi.fn().mockReturnValue(true),
        setAccessToken: vi.fn(),
        request: vi.fn(),
      };
    }),
  };
});

// Mock do Logger
vi.mock('@/shared/utils/logger', () => ({
  logger: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

describe('GoogleDriveProvider', () => {
  let provider: GoogleDriveProvider;
  const mockConfig = {
    serviceAccountEmail: 'test@example.com',
    serviceAccountPrivateKey: 'key',
    useServiceAccount: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    provider = new GoogleDriveProvider(mockConfig);
  });

  it('deve retornar o tipo correto do provider', () => {
    expect(provider.getProviderType()).toBe(StorageProviderType.GOOGLE_DRIVE);
  });

  it('deve validar a conexão corretamente', async () => {
    const isConnected = await provider.isConnected();
    expect(isConnected).toBe(true);
  });

  it('deve permitir conexão manual via token', async () => {
    await provider.connect('test-token', 123456);
    const clientInstance = (provider as any).client;
    expect(clientInstance.setAccessToken).toHaveBeenCalledWith('test-token', 123456);
  });

  it('deve permitir desconectar limpando o token', async () => {
    await provider.disconnect();
    const clientInstance = (provider as any).client;
    expect(clientInstance.setAccessToken).toHaveBeenCalledWith('');
  });

  it('deve falhar ao validar conexão se o client lançar erro', async () => {
    const clientInstance = (provider as any).client;
    clientInstance.validateConnection.mockRejectedValueOnce(new Error('Auth Failed'));
    
    const isConnected = await provider.isConnected();
    expect(isConnected).toBe(false);
  });
});
