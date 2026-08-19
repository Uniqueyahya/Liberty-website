import { prisma } from '../prisma';
import { AuthenticatedRequest } from './auth';

export const logAdminAction = async (
  req: AuthenticatedRequest,
  action: string,
  resource: string,
  resourceId?: string,
  details: Record<string, any> = {}
): Promise<void> => {
  try {
    const userId = req.user?.id || null;
    const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';

    await prisma.auditLog.create({
      data: {
        userId,
        action,
        resource,
        resourceId: resourceId || null,
        details: JSON.stringify(details),
        ipAddress: String(ipAddress),
      },
    });
  } catch (err) {
    console.error('[Audit Log Error]:', err);
  }
};
