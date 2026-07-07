import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { auditService } from '@/modules/dashboard/services/auditService';
import { ResponseUtils } from '@/shared/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return ResponseUtils.unauthorized();

  const result = await auditService.getNotifications(session.user.id);
  if (!result.success) return ResponseUtils.error(result.error);

  return ResponseUtils.success(result.data);
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return ResponseUtils.unauthorized();

  const body = await req.json();
  const { notificationId, all } = body;

  if (all) {
    const result = await auditService.markAllAsRead(session.user.id);
    if (!result.success) return ResponseUtils.error(result.error);
    return ResponseUtils.success(null, 'Todas as notificações marcadas como lidas');
  }

  if (!notificationId) return ResponseUtils.badRequest('ID da notificação é obrigatório');

  const result = await auditService.markAsRead(notificationId);
  if (!result.success) return ResponseUtils.error(result.error);

  return ResponseUtils.success(null, 'Notificação marcada como lida');
}
