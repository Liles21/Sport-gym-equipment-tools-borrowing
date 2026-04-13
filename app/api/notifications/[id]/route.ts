import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime = 'nodejs';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function DELETE(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
  try {
    const {id} = await params;

    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return apiError('Unauthorized', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = await verify(token);

    if (!payload) {
      return apiError('Invalid token', 401);
    }

    const notification = await prisma.notification.findUnique({
      where: {id},
      select: {id: true, userId: true},
    });

    if (!notification) {
      return apiError('Notification not found', 404);
    }

    if (notification.userId !== payload.userId) {
      return apiError('Forbidden', 403);
    }

    await prisma.notification.delete({
      where: {id},
    });

    return apiSuccess({id}, 'Notification deleted successfully');
  } catch (error) {
    console.error('Delete notification error:', error);
    return apiError('Internal server error', 500);
  }
}
