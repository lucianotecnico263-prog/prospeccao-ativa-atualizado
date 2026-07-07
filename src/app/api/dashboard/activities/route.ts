import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { auditService } from '@/modules/dashboard/services/auditService';
import { ResponseUtils } from '@/shared/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return ResponseUtils.unauthorized();

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get('limit') || '10');

  const result = await auditService.getRecentActivities(session.user.id, limit);
  if (!result.success) return ResponseUtils.error(result.error);

  return ResponseUtils.success(result.data);
}
