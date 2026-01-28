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

// 아이디(이메일) 찾기 - 이름으로 조회
auth.post('/find-email', async (c) => {
  try {
    const { name } = await c.req.json();

    if (!name) {
      return c.json({ error: '이름을 입력해주세요.' }, 400);
    }

    const db = c.env.DB;
    const users = await db
      .prepare('SELECT email, created_at FROM users WHERE name = ? ORDER BY created_at DESC')
      .bind(name)
      .all<{ email: string; created_at: string }>();

    if (!users.results || users.results.length === 0) {
      return c.json({ error: '해당 이름으로 등록된 계정을 찾을 수 없습니다.' }, 404);
    }

    // 이메일 마스킹 (예: test@example.com -> te**@example.com)
    const maskedEmails = users.results.map(user => {
      const [localPart, domain] = user.email.split('@');
      const maskedLocal = localPart.length > 2 
        ? localPart.substring(0, 2) + '*'.repeat(localPart.length - 2)
        : localPart[0] + '*'.repeat(localPart.length - 1);
      return {
        email: `${maskedLocal}@${domain}`,
        created_at: user.created_at,
      };
    });

    return c.json({
      success: true,
      message: '등록된 이메일을 찾았습니다.',
      emails: maskedEmails,
    });
  } catch (error) {
    console.error('Find email error:', error);
    return c.json({ error: '이메일 찾기 중 오류가 발생했습니다.' }, 500);
  }
});

// 비밀번호 재설정 토큰 생성
auth.post('/forgot-password', async (c) => {
  try {
    const { email } = await c.req.json();

    if (!email) {
      return c.json({ error: '이메일을 입력해주세요.' }, 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: '올바른 이메일 형식이 아닙니다.' }, 400);
    }

    const db = c.env.DB;
    const user = await db
      .prepare('SELECT id, email, name FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: number; email: string; name: string | null }>();

    if (!user) {
      // 보안을 위해 이메일이 존재하지 않아도 성공 메시지 반환
      return c.json({
        success: true,
        message: '비밀번호 재설정 안내가 전송되었습니다.',
      });
    }

    // 재설정 토큰 생성 (6자리 숫자)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const resetTokenExpiry = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30분 유효

    // 토큰 저장
    await db
      .prepare(
        'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?'
      )
      .bind(resetToken, resetTokenExpiry, user.id)
      .run();

    // 실제 환경에서는 이메일 전송
    // 여기서는 개발용으로 토큰을 응답으로 반환 (프로덕션에서는 제거해야 함)
    return c.json({
      success: true,
      message: '비밀번호 재설정 코드가 생성되었습니다.',
      // 개발용: 실제로는 이메일로 전송
      resetToken: resetToken, // 프로덕션에서 제거
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return c.json({ error: '비밀번호 재설정 요청 중 오류가 발생했습니다.' }, 500);
  }
});

// 비밀번호 재설정 토큰 검증
auth.post('/verify-reset-token', async (c) => {
  try {
    const { email, resetToken } = await c.req.json();

    if (!email || !resetToken) {
      return c.json({ error: '이메일과 인증 코드를 입력해주세요.' }, 400);
    }

    const db = c.env.DB;
    const user = await db
      .prepare(
        'SELECT id, reset_token, reset_token_expiry FROM users WHERE email = ?'
      )
      .bind(email)
      .first<{ id: number; reset_token: string | null; reset_token_expiry: string | null }>();

    if (!user || !user.reset_token || !user.reset_token_expiry) {
      return c.json({ error: '유효하지 않은 인증 코드입니다.' }, 400);
    }

    if (user.reset_token !== resetToken) {
      return c.json({ error: '인증 코드가 일치하지 않습니다.' }, 400);
    }

    // 토큰 만료 확인
    const now = new Date();
    const expiry = new Date(user.reset_token_expiry);
    if (now > expiry) {
      return c.json({ error: '인증 코드가 만료되었습니다. 다시 요청해주세요.' }, 400);
    }

    return c.json({
      success: true,
      message: '인증 코드가 확인되었습니다.',
    });
  } catch (error) {
    console.error('Verify reset token error:', error);
    return c.json({ error: '인증 코드 검증 중 오류가 발생했습니다.' }, 500);
  }
});

// 비밀번호 재설정 실행
auth.post('/reset-password', async (c) => {
  try {
    const { email, resetToken, newPassword } = await c.req.json();

    if (!email || !resetToken || !newPassword) {
      return c.json({ error: '모든 필드를 입력해주세요.' }, 400);
    }

    if (newPassword.length < 6) {
      return c.json({ error: '비밀번호는 최소 6자 이상이어야 합니다.' }, 400);
    }

    const db = c.env.DB;
    const user = await db
      .prepare(
        'SELECT id, reset_token, reset_token_expiry FROM users WHERE email = ?'
      )
      .bind(email)
      .first<{ id: number; reset_token: string | null; reset_token_expiry: string | null }>();

    if (!user || !user.reset_token || !user.reset_token_expiry) {
      return c.json({ error: '유효하지 않은 인증 코드입니다.' }, 400);
    }

    if (user.reset_token !== resetToken) {
      return c.json({ error: '인증 코드가 일치하지 않습니다.' }, 400);
    }

    // 토큰 만료 확인
    const now = new Date();
    const expiry = new Date(user.reset_token_expiry);
    if (now > expiry) {
      return c.json({ error: '인증 코드가 만료되었습니다. 다시 요청해주세요.' }, 400);
    }

    // 새 비밀번호 해싱
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // 비밀번호 업데이트 및 토큰 삭제
    await db
      .prepare(
        'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?'
      )
      .bind(passwordHash, user.id)
      .run();

    return c.json({
      success: true,
      message: '비밀번호가 성공적으로 재설정되었습니다.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return c.json({ error: '비밀번호 재설정 중 오류가 발생했습니다.' }, 500);
  }
});

// 비밀번호 재설정 요청 (토큰 생성)
auth.post('/request-reset', async (c) => {
  try {
    const { email } = await c.req.json();

    if (!email) {
      return c.json({ error: '이메일을 입력해주세요.' }, 400);
    }

    const db = c.env.DB;

    // 사용자 확인
    const user = await db
      .prepare('SELECT id, email FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: number; email: string }>();

    // 보안상 이메일 존재 여부를 노출하지 않음
    if (!user) {
      return c.json({
        success: true,
        message: '해당 이메일로 비밀번호 재설정 링크를 전송했습니다. (이메일이 존재하는 경우)',
      });
    }

    // 재설정 토큰 생성 (6자리 숫자 코드)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const resetTokenExpiry = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30분 후

    // 토큰 저장
    await db
      .prepare('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?')
      .bind(resetToken, resetTokenExpiry, user.id)
      .run();

    // 실제 프로덕션에서는 이메일 발송 서비스 사용
    console.log(`비밀번호 재설정 코드 (${user.email}): ${resetToken}`);

    return c.json({
      success: true,
      message: '비밀번호 재설정 코드를 발송했습니다. 이메일을 확인해주세요.',
      // 개발 환경: 실제 프로덕션에서는 이 줄 제거
      resetToken: resetToken,
    });
  } catch (error) {
    console.error('Request reset error:', error);
    return c.json({ error: '비밀번호 재설정 요청 중 오류가 발생했습니다.' }, 500);
  }
});

// 비밀번호 재설정 (토큰 확인 후 변경)
auth.post('/reset-password', async (c) => {
  try {
    const { email, resetToken, newPassword } = await c.req.json();

    if (!email || !resetToken || !newPassword) {
      return c.json({ error: '모든 필드를 입력해주세요.' }, 400);
    }

    if (newPassword.length < 6) {
      return c.json({ error: '비밀번호는 최소 6자 이상이어야 합니다.' }, 400);
    }

    const db = c.env.DB;

    // 사용자 및 토큰 확인
    const user = await db
      .prepare('SELECT id, email, reset_token, reset_token_expiry FROM users WHERE email = ?')
      .bind(email)
      .first<{ id: number; email: string; reset_token: string | null; reset_token_expiry: string | null }>();

    if (!user || !user.reset_token || !user.reset_token_expiry) {
      return c.json({ error: '유효하지 않은 재설정 요청입니다.' }, 400);
    }

    // 토큰 일치 확인
    if (user.reset_token !== resetToken) {
      return c.json({ error: '재설정 코드가 올바르지 않습니다.' }, 400);
    }

    // 토큰 만료 확인
    const now = new Date();
    const expiry = new Date(user.reset_token_expiry);
    if (now > expiry) {
      return c.json({ error: '재설정 코드가 만료되었습니다. 다시 요청해주세요.' }, 400);
    }

    // 새 비밀번호 해시
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 비밀번호 업데이트 및 토큰 삭제
    await db
      .prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?')
      .bind(hashedPassword, user.id)
      .run();

    return c.json({
      success: true,
      message: '비밀번호가 성공적으로 변경되었습니다.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return c.json({ error: '비밀번호 재설정 중 오류가 발생했습니다.' }, 500);
  }
});

export default auth;
