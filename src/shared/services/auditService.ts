/**
 * Serviço de Auditoria
 * 
 * Responsável por persistir atividades do usuário no banco de dados.
 */

import { prisma } from '@/lib/prisma';
import { ActivityAction } from '../types';
import { logger } from '../utils/logger';

class AuditService {
  /**
   * Registra uma atividade no banco de dados
   */
  async logActivity(params: {
    action: ActivityAction;
    userId: string;
    fileId?: string;
    metadata?: Record<string, any>;
  }) {
    try {
      const { action, userId, fileId, metadata } = params;

      const activity = await prisma.activity.create({
        data: {
          action,
          userId,
          fileId,
          metadata: metadata ? JSON.stringify(metadata) : null,
          timestamp: new Date(),
        },
      });

      logger.info(`Atividade registrada: ${action} por usuário ${userId}`, 'AuditService');
      return activity;
    } catch (error) {
      logger.error('Falha ao registrar atividade no banco', 'AuditService', error);
      // Não lançamos o erro para não travar a operação principal do usuário
      return null;
    }
  }

  /**
   * Obtém atividades recentes de um usuário
   */
  async getUserActivities(userId: string, limit = 10) {
    try {
      return await prisma.activity.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        take: limit,
        include: {
          file: true,
        },
      });
    } catch (error) {
      logger.error(`Falha ao buscar atividades do usuário ${userId}`, 'AuditService', error);
      return [];
    }
  }
}

export const auditService = new AuditService();
