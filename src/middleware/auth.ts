import { Context, Next } from 'hono';
import { verify } from 'hono/jwt';

/**
 * JWT 토큰 검증 미들웨어
 */
export async function authMiddleware(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: '인증이 필요합니다' }, 401);
  }

  const token = authHeader.substring(7);
  const jwtSecret = c.env?.JWT_SECRET || 'default-secret-key-change-in-production';

  try {
    const payload = await verify(token, jwtSecret, 'HS256');
    c.set('user', payload);
    await next();
  } catch (error) {
    console.error('Token verification error:', error);
    return c.json({ error: '유효하지 않은 토큰입니다' }, 401);
  }
}

/**
 * 관리자 권한 검증 미들웨어
 */
export async function adminMiddleware(c: Context, next: Next) {
  const user = c.get('user');
  
  if (!user || user.role !== 'admin') {
    return c.json({ error: '관리자 권한이 필요합니다' }, 403);
  }

  await next();
}
