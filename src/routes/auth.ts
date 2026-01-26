import { Hono } from 'hono';
import { sign, verify } from 'hono/jwt';
import { cors } from 'hono/cors';
import bcrypt from 'bcryptjs';

type Bindings = {
  DB: D1Database;
  JWT_SECRET?: string;
};

const auth = new Hono<{ Bindings: Bindings }>();

// CORS 설정
auth.use('/*', cors());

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

    // 비밀번호 해싱 (bcrypt 사용)
    const passwordHash = await bcrypt.hash(password, 10);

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

    // 사용자 조회 (role 포함)
    const user = await db
      .prepare('SELECT id, email, password_hash, name, role FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: number; email: string; password_hash: string; name: string | null; role: string }>();

    if (!user) {
      return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, 401);
    }

    // 비밀번호 확인 (bcrypt 사용)
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, 401);
    }

    // JWT 토큰 생성 (role 포함)
    const jwtSecret = c.env.JWT_SECRET || 'default-secret-key-change-in-production';
    const token = await sign(
      {
        userId: user.id,
        sub: user.id,
        email: user.email,
        role: user.role || 'user',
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
        role: user.role || 'user',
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
