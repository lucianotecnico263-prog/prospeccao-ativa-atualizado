import { sharingService } from '@/modules/sharing/services/sharingService';
import { prisma } from '@/lib/prisma';

// Mock do Prisma
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    permission: {
      upsert: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    activity: {
      create: jest.fn(),
    },
    notification: {
      create: jest.fn(),
    },
    file: {
      findUnique: jest.fn(),
    },
  },
}));

describe('SharingService', () => {
  const mockUserId = 'user-1';
  const mockItemId = 'file-1';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('checkPermission', () => {
    it('deve retornar "owner" se o usuário for o dono do arquivo', async () => {
      (prisma.file.findUnique as jest.Mock).mockResolvedValue({ ownerId: mockUserId });
      
      const result = await sharingService.checkPermission(mockItemId, mockUserId);
      
      expect(result.success).toBe(true);
      expect(result.data).toBe('owner');
    });

    it('deve retornar o nível de permissão se o usuário tiver acesso específico', async () => {
      (prisma.file.findUnique as jest.Mock).mockResolvedValue({ ownerId: 'other-user' });
      (prisma.permission.findUnique as jest.Mock).mockResolvedValue({ level: 'EDIT' });
      
      const result = await sharingService.checkPermission(mockItemId, mockUserId);
      
      expect(result.success).toBe(true);
      expect(result.data).toBe('editor');
    });

    it('deve retornar null se o usuário não tiver acesso', async () => {
      (prisma.file.findUnique as jest.Mock).mockResolvedValue({ ownerId: 'other-user' });
      (prisma.permission.findUnique as jest.Mock).mockResolvedValue(null);
      
      const result = await sharingService.checkPermission(mockItemId, mockUserId);
      
      expect(result.success).toBe(true);
      expect(result.data).toBe(null);
    });
  });

  describe('shareItem', () => {
    it('deve criar permissão e notificação ao compartilhar', async () => {
      const mockRecipient = { email: 'target@example.com' };
      const mockTargetUser = { id: 'user-2', email: 'target@example.com' };
      
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockTargetUser);
      (prisma.permission.upsert as jest.Mock).mockResolvedValue({
        id: 'perm-1',
        fileId: mockItemId,
        userId: 'user-2',
        level: 'VIEW',
        user: mockTargetUser,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await sharingService.shareItem({
        itemId: mockItemId,
        itemType: 'file',
        recipients: [mockRecipient],
        level: 'viewer',
      }, mockUserId);

      expect(result.success).toBe(true);
      expect(prisma.permission.upsert).toHaveBeenCalled();
      expect(prisma.notification.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({ userId: 'user-2' })
      }));
      expect(prisma.activity.create).toHaveBeenCalled();
    });
  });
});
