/**
 * Serviço de Compartilhamento
 * 
 * Responsável por operações de compartilhamento:
 * - Compartilhar arquivos e pastas
 * - Gerenciar permissões internas
 * - Revogar acesso
 * 
 * SPRINT 18: Implementação real com Prisma e Colaboração Interna
 */

import { prisma } from '@/lib/prisma';
import type {
  SharePermission,
  ShareRequest,
  ShareInfo,
  ShareActivity,
  PermissionLevel,
  ShareServiceResponse,
} from '../types';
import { logger } from '@/shared/utils';
import { PermissionLevel as PrismaPermissionLevel } from '@prisma/client';

/**
 * Mapeia os níveis de permissão do frontend para o enum do Prisma
 */
const mapToPrismaLevel = (level: PermissionLevel): PrismaPermissionLevel => {
  switch (level) {
    case 'owner':
      return PrismaPermissionLevel.ADMIN;
    case 'editor':
      return PrismaPermissionLevel.EDIT;
    case 'viewer':
    default:
      return PrismaPermissionLevel.VIEW;
  }
};

/**
 * Mapeia os níveis de permissão do Prisma para o frontend
 */
const mapFromPrismaLevel = (level: PrismaPermissionLevel): PermissionLevel => {
  switch (level) {
    case PrismaPermissionLevel.ADMIN:
      return 'owner';
    case PrismaPermissionLevel.EDIT:
      return 'editor';
    case PrismaPermissionLevel.VIEW:
    default:
      return 'viewer';
  }
};

class SharingService {
  /**
   * Compartilhar item (arquivo ou pasta)
   */
  async shareItem(request: ShareRequest, currentUserId: string): Promise<ShareServiceResponse<SharePermission[]>> {
    try {
      const createdPermissions: SharePermission[] = [];

      // SPRINT 18: Apenas compartilhamento interno via email/userId
      for (const recipient of request.recipients) {
        let targetUserId = recipient.userId;
        const targetEmail = recipient.email;

        logger.info(`Iniciando compartilhamento de ${request.itemId} com ${targetEmail || targetUserId}`, 'SharingService');

        // Se não tiver userId, busca pelo email
        if (!targetUserId && targetEmail) {
          const user = await prisma.user.findUnique({
            where: { email: targetEmail },
          });
          if (user) {
            targetUserId = user.id;
          } else {
            logger.warn(`SharingService: Usuário não encontrado para o email ${targetEmail}`);
            continue; // Pula se o usuário não existir na plataforma
          }
        }

        if (!targetUserId) continue;

        // Cria ou atualiza a permissão no banco
        const permission = await prisma.permission.upsert({
          where: {
            fileId_userId: {
              fileId: request.itemId,
              userId: targetUserId,
            },
          },
          update: {
            level: mapToPrismaLevel(request.level),
          },
          create: {
            fileId: request.itemId,
            userId: targetUserId,
            level: mapToPrismaLevel(request.level),
          },
          include: {
            user: true,
          },
        });

        const sharePermission: SharePermission = {
          id: permission.id,
          itemId: permission.fileId,
          itemType: request.itemType,
          userId: permission.userId,
          email: permission.user.email,
          level: mapFromPrismaLevel(permission.level),
          createdAt: permission.createdAt,
          updatedAt: permission.updatedAt,
          createdBy: currentUserId,
        };

        createdPermissions.push(sharePermission);

        // Registrar atividade
        await prisma.activity.create({
          data: {
            action: 'share',
            type: 'USER_ACTION',
            userId: currentUserId,
            fileId: request.itemId,
            metadata: JSON.stringify({
              targetEmail: recipient.email || permission.user.email,
              level: request.level,
            }),
          },
        });

        // Criar notificação para o destinatário
        await prisma.notification.create({
          data: {
            userId: targetUserId,
            message: `Um item foi compartilhado com você com nível ${request.level}`,
            link: `/dashboard/files?id=${request.itemId}`,
          },
        });

        logger.info(`Item ${request.itemId} compartilhado com sucesso com ${targetEmail || targetUserId}`, 'SharingService');
      }

      return {
        success: true,
        data: createdPermissions,
      };
    } catch (error) {
      logger.error('SharingService: Erro ao compartilhar item', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao compartilhar',
      };
    }
  }

  /**
   * Obter permissões de um item
   */
  async getItemPermissions(itemId: string): Promise<ShareServiceResponse<SharePermission[]>> {
    try {
      const permissions = await prisma.permission.findMany({
        where: { fileId: itemId },
        include: { user: true },
      });

      const data: SharePermission[] = permissions.map((p) => ({
        id: p.id,
        itemId: p.fileId,
        itemType: 'file', // Simplificação para Sprint 18
        userId: p.userId,
        email: p.user.email,
        level: mapFromPrismaLevel(p.level),
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        createdBy: 'system', // Informação não armazenada na Permission do Prisma original
      }));

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter permissões',
      };
    }
  }

  /**
   * Atualizar permissão
   */
  async updatePermission(
    permissionId: string,
    newLevel: PermissionLevel,
    currentUserId: string
  ): Promise<ShareServiceResponse<SharePermission>> {
    try {
      const permission = await prisma.permission.update({
        where: { id: permissionId },
        data: { level: mapToPrismaLevel(newLevel) },
        include: { user: true },
      });

      // Registrar atividade
      await prisma.activity.create({
        data: {
          action: 'share', // Reusando ação existente
          type: 'USER_ACTION',
          userId: currentUserId,
          fileId: permission.fileId,
          metadata: JSON.stringify({
            action: 'permission_change',
            targetEmail: permission.user.email,
            newLevel,
          }),
        },
      });

      return {
        success: true,
        data: {
          id: permission.id,
          itemId: permission.fileId,
          itemType: 'file',
          userId: permission.userId,
          email: permission.user.email,
          level: mapFromPrismaLevel(permission.level),
          createdAt: permission.createdAt,
          updatedAt: permission.updatedAt,
          createdBy: currentUserId,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao atualizar permissão',
      };
    }
  }

  /**
   * Remover permissão
   */
  async removePermission(permissionId: string, currentUserId: string): Promise<ShareServiceResponse<void>> {
    try {
      const permission = await prisma.permission.delete({
        where: { id: permissionId },
        include: { user: true },
      });

      // Registrar atividade
      await prisma.activity.create({
        data: {
          action: 'unshare',
          type: 'USER_ACTION',
          userId: currentUserId,
          fileId: permission.fileId,
          metadata: JSON.stringify({
            targetEmail: permission.user.email,
          }),
        },
      });

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao remover permissão',
      };
    }
  }

  /**
   * Obter informações completas de compartilhamento
   */
  async getShareInfo(itemId: string): Promise<ShareServiceResponse<ShareInfo>> {
    try {
      const file = await prisma.file.findUnique({
        where: { id: itemId },
        include: {
          owner: true,
          permissions: {
            include: { user: true },
          },
        },
      });

      if (!file) {
        return { success: false, error: 'Arquivo não encontrado' };
      }

      const permissions: SharePermission[] = file.permissions.map((p) => ({
        id: p.id,
        itemId: p.fileId,
        itemType: 'file',
        userId: p.userId,
        email: p.user.email,
        level: mapFromPrismaLevel(p.level),
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        createdBy: file.ownerId,
      }));

      const shareInfo: ShareInfo = {
        itemId,
        itemType: 'file',
        owner: {
          id: file.owner.id,
          name: file.owner.name || 'Proprietário',
          email: file.owner.email,
        },
        permissions,
        publicLinks: [], // SPRINT 18: Links públicos desativados
        sharedWith: permissions.length,
      };

      return {
        success: true,
        data: shareInfo,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao obter informações',
      };
    }
  }

  /**
   * Verificar permissão de acesso
   */
  async checkPermission(
    itemId: string,
    userId: string
  ): Promise<ShareServiceResponse<PermissionLevel | null>> {
    try {
      // 1. Verificar se é o proprietário
      const file = await prisma.file.findUnique({
        where: { id: itemId },
        select: { ownerId: true },
      });

      if (file && file.ownerId === userId) {
        return { success: true, data: 'owner' };
      }

      // 2. Verificar permissões específicas
      const permission = await prisma.permission.findUnique({
        where: {
          fileId_userId: {
            fileId: itemId,
            userId: userId,
          },
        },
      });

      return {
        success: true,
        data: permission ? mapFromPrismaLevel(permission.level) : null,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro ao verificar permissão',
      };
    }
  }
}

/**
 * Instância singleton do serviço de compartilhamento
 */
export const sharingService = new SharingService();
