import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime = 'nodejs';
import {hashPassword, comparePassword} from '@/lib/password';
import {sign, setTokenCookie} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {email, password, name} = body;

    if (!email || !password || !name) {
      return apiError('Missing required fields: email, password, name');
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: {email},
    });

    if (existingUser) {
      return apiError('User already exists with this email', 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'BORROWER',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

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
        user,
        token,
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    console.error('Register error:', error);
    return apiError('Internal server error', 500);
  }
}
