/**
 * Audit & Notification Service
 * 
 * Responsável por gerenciar o histórico de atividades e notificações do sistema.
 */

import { prisma } from '@/lib/prisma';
import { logger } from '@/shared/utils';
import type { Activity, Notification, ApiResponse } from '@/shared/types';

class AuditService {
  /**
   * Obtém as atividades recentes do usuário
   */
  async getRecentActivities(userId: string, limit = 10): Promise<ApiResponse<Activity[]>> {
    try {
      const activities = await prisma.activity.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        take: limit,
      });

      return {
        success: true,
        data: activities.map(a => ({
          id: a.id,
          action: a.action as any,
          userId: a.userId,
          fileId: a.fileId,
          timestamp: a.timestamp,
          metadata: a.metadata ? JSON.parse(a.metadata) : undefined,
          type: a.type as any,
        })),
      };
    } catch (error) {
      logger.error('AuditService: Erro ao buscar atividades', error);
      return { success: false, error: 'Erro ao buscar atividades' };
    }
  }

  /**
   * Obtém notificações não lidas do usuário
   */
  async getNotifications(userId: string): Promise<ApiResponse<Notification[]>> {
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      return {
        success: true,
        data: notifications.map(n => ({
          id: n.id,
          userId: n.userId,
          message: n.message,
          link: n.link || undefined,
          read: n.read,
          createdAt: n.createdAt,
        })),
      };
    } catch (error) {
      logger.error('AuditService: Erro ao buscar notificações', error);
      return { success: false, error: 'Erro ao buscar notificações' };
    }
  }

  /**
   * Marca uma notificação como lida
   */
  async markAsRead(notificationId: string): Promise<ApiResponse<void>> {
    try {
      await prisma.notification.update({
        where: { id: notificationId },
        data: { read: true },
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro ao atualizar notificação' };
    }
  }

  /**
   * Marca todas as notificações como lidas
   */
  async markAllAsRead(userId: string): Promise<ApiResponse<void>> {
    try {
      await prisma.notification.updateMany({
        where: { userId, read: false },
        data: { read: true },
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro ao atualizar notificações' };
    }
  }
}

export const auditService = new AuditService();
