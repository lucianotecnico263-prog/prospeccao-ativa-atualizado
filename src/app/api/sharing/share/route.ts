import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sharingService } from '@/modules/sharing/services/sharingService';
import { ResponseUtils, logger } from '@/shared/utils';
import { ShareFileSchema } from '@/lib/validators';

/**
 * POST /api/sharing/share
 * Compartilha um item com outros usuários
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return ResponseUtils.unauthorized();
    }

    const body = await req.json();
    
    // Validação com Zod
    const validation = ShareFileSchema.safeParse(body);
    if (!validation.success) {
      return ResponseUtils.badRequest('Dados inválidos', validation.error.format());
    }

    const { fileId, email, userId, level } = validation.data;

    // Verificar se o usuário atual tem permissão para compartilhar
    const permissionCheck = await sharingService.checkPermission(fileId, session.user.id);
    if (!permissionCheck.success || permissionCheck.data !== 'owner') {
      return ResponseUtils.forbidden('Você não tem permissão para compartilhar este item');
    }

    // Adaptar para o formato esperado pelo sharingService.shareItem
    const result = await sharingService.shareItem({
      itemId: fileId,
      itemType: 'file',
      recipients: [{ email, userId }],
      level: level as any, // Mapeamento de 'view'|'edit'|'admin' para os tipos do sharingService
    }, session.user.id);

    if (!result.success) {
      return ResponseUtils.error(result.error || 'Erro ao compartilhar item');
    }

    return ResponseUtils.success(result.data, 'Item compartilhado com sucesso');
  } catch (error) {
    logger.error('API Sharing Share: Erro inesperado', error);
    return ResponseUtils.serverError();
  }
}
