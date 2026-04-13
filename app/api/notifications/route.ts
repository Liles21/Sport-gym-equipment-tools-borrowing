import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime = 'nodejs';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return apiError('Unauthorized', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = await verify(token);

    if (!payload) {
      return apiError('Invalid token', 401);
    }

    const {searchParams} = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const notifications = await prisma.notification.findMany({
      where: {userId: payload.userId},
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {createdAt: 'desc'},
    });

    const total = await prisma.notification.count({
      where: {userId: payload.userId},
    });

    const unreadCount = await prisma.notification.count({
      where: {userId: payload.userId, isRead: false},
    });

    return apiSuccess(
      {
        notifications,
        total,
        unreadCount,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      'Notifications fetched successfully'
    );
  } catch (error) {
    console.error('Get notifications error:', error);
    return apiError('Internal server error', 500);
  }
}
