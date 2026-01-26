import { Hono } from 'hono';
import { sign, verify } from 'hono/jwt';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  JWT_SECRET?: string;
};

const auth = new Hono<{ Bindings: Bindings }>();

// CORS 설정
auth.use('/*', cors());

// 간단한 비밀번호 해싱 (프로덕션에서는 bcrypt 사용 권장)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// 회원가입
auth.post('/register', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    // 입력 검증
    if (!email || !password) {
      return c.json({ error: '이메일과 비밀번호는 필수입니다.' }, 400);
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: '올바른 이메일 형식이 아닙니다.' }, 400);
    }

    // 비밀번호 길이 검증
    if (password.length < 6) {
      return c.json({ error: '비밀번호는 최소 6자 이상이어야 합니다.' }, 400);
    }

    const db = c.env.DB;

    // 이메일 중복 체크
    const existingUser = await db
      .prepare('SELECT id FROM users WHERE email = ?')
      .bind(email)
      .first();

    if (existingUser) {
      return c.json({ error: '이미 등록된 이메일입니다.' }, 409);
    }

    // 비밀번호 해싱
    const passwordHash = await hashPassword(password);

    // 사용자 생성
    const result = await db
      .prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)')
      .bind(email, passwordHash, name || null)
      .run();

    if (!result.success) {
      return c.json({ error: '회원가입에 실패했습니다.' }, 500);
    }

    // JWT 토큰 생성
    const jwtSecret = c.env.JWT_SECRET || 'default-secret-key-change-in-production';
    const token = await sign(
      {
        sub: result.meta.last_row_id,
        email: email,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7일
      },
      jwtSecret
    );

    return c.json({
      success: true,
      message: '회원가입이 완료되었습니다.',
      token,
      user: {
        id: result.meta.last_row_id,
        email,
        name: name || null,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return c.json({ error: '회원가입 처리 중 오류가 발생했습니다.' }, 500);
  }
});

// 로그인
auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    // 입력 검증
    if (!email || !password) {
      return c.json({ error: '이메일과 비밀번호를 입력해주세요.' }, 400);
    }

    const db = c.env.DB;

    // 사용자 조회
    const user = await db
      .prepare('SELECT id, email, password_hash, name FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: number; email: string; password_hash: string; name: string | null }>();

    if (!user) {
      return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, 401);
    }

    // 비밀번호 확인
    const passwordHash = await hashPassword(password);
    if (passwordHash !== user.password_hash) {
      return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, 401);
    }

    // JWT 토큰 생성
    const jwtSecret = c.env.JWT_SECRET || 'default-secret-key-change-in-production';
    const token = await sign(
      {
        sub: user.id,
        email: user.email,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7일
      },
      jwtSecret
    );

    return c.json({
      success: true,
      message: '로그인이 완료되었습니다.',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: '로그인 처리 중 오류가 발생했습니다.' }, 500);
  }
});

// 사용자 정보 조회 (토큰 검증)
auth.get('/me', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: '인증 토큰이 필요합니다.' }, 401);
    }

    const token = authHeader.substring(7);
    const jwtSecret = c.env.JWT_SECRET || 'default-secret-key-change-in-production';

    try {
      const payload = await verify(token, jwtSecret, 'HS256');
      const userId = payload.sub as number;

      const db = c.env.DB;
      const user = await db
        .prepare('SELECT id, email, name, created_at FROM users WHERE id = ?')
        .bind(userId)
        .first<{ id: number; email: string; name: string | null; created_at: string }>();

      if (!user) {
        return c.json({ error: '사용자를 찾을 수 없습니다.' }, 404);
      }

      return c.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          created_at: user.created_at,
        },
      });
    } catch (error) {
      return c.json({ error: '유효하지 않은 토큰입니다.' }, 401);
    }
  } catch (error) {
    console.error('Me error:', error);
    return c.json({ error: '사용자 정보 조회 중 오류가 발생했습니다.' }, 500);
  }
});

export default auth;
