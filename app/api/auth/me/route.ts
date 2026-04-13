import {NextRequest} from 'next/server';
import {getTokenFromCookie, verify} from '@/lib/auth';
import {prisma} from '@/lib/prisma';
import {apiSuccess, apiError} from '@/lib/api-response';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const token = await getTokenFromCookie();

    if (!token) {
      return apiError('No token found', 401);
    }

    const payload = await verify(token);

    if (!payload) {
      return apiError('Invalid token', 401);
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: {id: payload.userId},
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        bio: true,
      },
    });

    if (!user) {
      return apiError('User not found', 404);
    }

    return apiSuccess({user, token}, 'User fetched successfully');
  } catch (error) {
    console.error('Get current user error:', error);
    return apiError('Internal server error', 500);
  }
}
