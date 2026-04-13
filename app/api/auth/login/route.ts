import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime = 'nodejs';
import {comparePassword} from '@/lib/password';
import {sign, setTokenCookie} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {email, password} = body;

    if (!email || !password) {
      return apiError('Missing required fields: email, password');
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: {email},
    });

    if (!user) {
      return apiError('Invalid email or password', 401);
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return apiError('Invalid email or password', 401);
    }

    // Generate token
    const token = await sign({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Set cookie
    await setTokenCookie(token);

    return apiSuccess(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
      },
      'Logged in successfully'
    );
  } catch (error) {
    console.error('Login error:', error);
    return apiError('Internal server error', 500);
  }
}
