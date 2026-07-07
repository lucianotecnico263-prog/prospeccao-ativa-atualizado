import { auditService } from '@/modules/dashboard/services/auditService';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    activity: {
      findMany: jest.fn(),
    },
    notification: {
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  },
}));

describe('AuditService', () => {
  const mockUserId = 'user-1';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getRecentActivities', () => {
    it('deve retornar lista de atividades formatada', async () => {
      const mockActivities = [
        {
          id: 'act-1',
          action: 'upload',
          userId: mockUserId,
          fileId: 'file-1',
          timestamp: new Date(),
          metadata: JSON.stringify({ fileName: 'test.pdf' }),
          type: 'USER_ACTION',
        }
      ];
      
      (prisma.activity.findMany as jest.Mock).mockResolvedValue(mockActivities);

      const result = await auditService.getRecentActivities(mockUserId);

      expect(result.success).toBe(true);
      expect(result.data?.[0].action).toBe('upload');
      expect(result.data?.[0].metadata).toEqual({ fileName: 'test.pdf' });
    });
  });

  describe('markAsRead', () => {
    it('deve atualizar o status da notificação', async () => {
      const mockId = 'notif-1';
      
      await auditService.markAsRead(mockId);

      expect(prisma.notification.update).toHaveBeenCalledWith({
        where: { id: mockId },
        data: { read: true },
      });
    });
  });
});
