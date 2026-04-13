import {jwtVerify, SignJWT} from 'jose';
import {cookies} from 'next/headers';
import {NextRequest, NextResponse} from 'next/server';

const SECRET_KEY = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
const key = new TextEncoder().encode(SECRET_KEY);

interface TokenPayload {
  userId: string;
  email: string;
  role: 'ADMIN' | 'BORROWER';
  [key: string]: any;
}

export async function sign(payload: TokenPayload): Promise<string> {
  const token = await new SignJWT(payload as any)
    .setProtectedHeader({alg: 'HS256'})
    .setExpirationTime('7d')
    .sign(key);

  return token;
}

export async function verify(token: string): Promise<TokenPayload | null> {
  try {
    const verified = await jwtVerify(token, key);
    return verified.payload as TokenPayload;
  } catch (err) {
    return null;
  }
}

export async function setTokenCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

export async function getTokenFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get('token')?.value || null;
}

export async function clearTokenCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('token');
}

export async function verifyAuth(request: NextRequest): Promise<TokenPayload | null> {
  const token = request.headers.get('Authorization')?.split(' ')[1];

  if (!token) {
    return null;
  }

  return verify(token);
}
