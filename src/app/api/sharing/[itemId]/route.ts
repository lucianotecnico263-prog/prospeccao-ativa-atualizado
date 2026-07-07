import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sharingService } from '@/modules/sharing/services/sharingService';
import { ResponseUtils, logger } from '@/shared/utils';

/**
 * GET /api/sharing/[itemId]
 * Obtém informações de compartilhamento de um item
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return ResponseUtils.unauthorized();
    }

    const { itemId } = params;

    // Verificar se o usuário tem acesso ao item
    const permissionCheck = await sharingService.checkPermission(itemId, session.user.id);
    if (!permissionCheck.success || !permissionCheck.data) {
      return ResponseUtils.forbidden('Você não tem acesso a este item');
    }

    const result = await sharingService.getShareInfo(itemId);
    if (!result.success) {
      return ResponseUtils.error(result.error || 'Erro ao obter informações de compartilhamento');
    }

    return ResponseUtils.success(result.data);
  } catch (error) {
    logger.error('API Sharing GET: Erro inesperado', error);
    return ResponseUtils.serverError();
  }
}

/**
 * PATCH /api/sharing/[itemId]
 * Atualiza uma permissão (usa permissionId no corpo)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return ResponseUtils.unauthorized();
    }

    const { itemId } = params;
    const { permissionId, level } = await req.json();

    if (!permissionId || !level) {
      return ResponseUtils.badRequest('ID da permissão e nível são obrigatórios');
    }

    // Verificar se o usuário é proprietário
    const permissionCheck = await sharingService.checkPermission(itemId, session.user.id);
    if (!permissionCheck.success || permissionCheck.data !== 'owner') {
      return ResponseUtils.forbidden('Apenas proprietários podem alterar permissões');
    }

    const result = await sharingService.updatePermission(permissionId, level, session.user.id);
    if (!result.success) {
      return ResponseUtils.error(result.error || 'Erro ao atualizar permissão');
    }

    return ResponseUtils.success(result.data, 'Permissão atualizada com sucesso');
  } catch (error) {
    logger.error('API Sharing PATCH: Erro inesperado', error);
    return ResponseUtils.serverError();
  }
}

/**
 * DELETE /api/sharing/[itemId]
 * Remove uma permissão (usa permissionId no corpo ou query)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return ResponseUtils.unauthorized();
    }

    const { itemId } = params;
    const { searchParams } = new URL(req.url);
    const permissionId = searchParams.get('permissionId');

    if (!permissionId) {
      return ResponseUtils.badRequest('ID da permissão é obrigatório');
    }

    // Verificar se o usuário é proprietário
    const permissionCheck = await sharingService.checkPermission(itemId, session.user.id);
    if (!permissionCheck.success || permissionCheck.data !== 'owner') {
      return ResponseUtils.forbidden('Apenas proprietários podem remover permissões');
    }

    const result = await sharingService.removePermission(permissionId, session.user.id);
    if (!result.success) {
      return ResponseUtils.error(result.error || 'Erro ao remover permissão');
    }

    return ResponseUtils.success(null, 'Acesso revogado com sucesso');
  } catch (error) {
    logger.error('API Sharing DELETE: Erro inesperado', error);
    return ResponseUtils.serverError();
  }
}
