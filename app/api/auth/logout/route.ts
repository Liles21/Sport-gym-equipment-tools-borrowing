import {NextRequest} from 'next/server';
import {clearTokenCookie} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    await clearTokenCookie();
    return apiSuccess({}, 'Logged out successfully');
  } catch (error) {
    console.error('Logout error:', error);
    return apiError('Internal server error', 500);
  }
}
