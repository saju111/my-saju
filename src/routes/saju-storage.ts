import { Hono } from 'hono';
import { verify } from 'hono/jwt';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  JWT_SECRET?: string;
};

const sajuStorage = new Hono<{ Bindings: Bindings }>();

// CORS 설정
sajuStorage.use('/*', cors());

// JWT 인증 미들웨어
async function authenticate(c: any): Promise<number | null> {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('[Auth] No Authorization header');
    return null;
  }

  const token = authHeader.substring(7);
  const jwtSecret = c.env.JWT_SECRET || 'default-secret-key-change-in-production';
  console.log('[Auth] JWT Secret:', jwtSecret.substring(0, 10) + '...');

  try {
    const payload = await verify(token, jwtSecret, 'HS256');
    console.log('[Auth] Token verified, user ID:', payload.sub);
    return payload.sub as number;
  } catch (error) {
    console.error('[Auth] JWT verify failed:', error);
    return null;
  }
}

// 사주 저장
sajuStorage.post('/save', async (c) => {
  try {
    const userId = await authenticate(c);
    if (!userId) {
      return c.json({ error: '로그인이 필요합니다.' }, 401);
    }

    const body = await c.req.json();
    console.log('[Save] 저장 요청 받음:', {
      name: body.name,
      birth_year: body.birth_year,
      birth_month: body.birth_month,
      birth_day: body.birth_day,
      calendar_type: body.calendar_type,
      is_leap_month: body.is_leap_month
    });
    
    const {
      name,
      gender,
      birth_year,
      birth_month,
      birth_day,
      birth_hour,
      time_type,
      calendar_type,
      is_leap_month,
      saju_data,
    } = body;

    // 입력 검증
    if (!name || !gender || !birth_year || !birth_month || !birth_day || !calendar_type || !saju_data) {
      return c.json({ error: '필수 정보를 모두 입력해주세요.' }, 400);
    }

    const db = c.env.DB;

    // 사주 데이터를 JSON 문자열로 변환
    const sajuDataString = typeof saju_data === 'string' ? saju_data : JSON.stringify(saju_data);

    // 사주 기록 저장
    const result = await db
      .prepare(`
        INSERT INTO saju_records 
        (user_id, name, gender, birth_year, birth_month, birth_day, birth_hour, time_type, calendar_type, is_leap_month, saju_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        userId,
        name,
        gender,
        birth_year,
        birth_month,
        birth_day,
        birth_hour !== undefined ? birth_hour : null,
        time_type !== undefined ? time_type : null,
        calendar_type,
        is_leap_month ? 1 : 0,
        sajuDataString
      )
      .run();

    if (!result.success) {
      return c.json({ error: '사주 저장에 실패했습니다.' }, 500);
    }

    return c.json({
      success: true,
      message: '사주가 저장되었습니다.',
      id: result.meta.last_row_id,
    });
  } catch (error) {
    console.error('Save saju error:', error);
    return c.json({ error: '사주 저장 중 오류가 발생했습니다.' }, 500);
  }
});

// 사주 목록 조회
sajuStorage.get('/list', async (c) => {
  try {
    const userId = await authenticate(c);
    if (!userId) {
      return c.json({ error: '로그인이 필요합니다.' }, 401);
    }

    const db = c.env.DB;

    // 사용자의 사주 기록 조회 (최신순)
    const records = await db
      .prepare(`
        SELECT 
          id, name, gender, birth_year, birth_month, birth_day, birth_hour, 
          time_type, calendar_type, is_leap_month, created_at
        FROM saju_records
        WHERE user_id = ?
        ORDER BY created_at DESC
      `)
      .bind(userId)
      .all();

    return c.json({
      success: true,
      records: records.results || [],
    });
  } catch (error) {
    console.error('List saju error:', error);
    return c.json({ error: '사주 목록 조회 중 오류가 발생했습니다.' }, 500);
  }
});

// 사주 상세 조회
sajuStorage.get('/:id', async (c) => {
  try {
    const userId = await authenticate(c);
    if (!userId) {
      return c.json({ error: '로그인이 필요합니다.' }, 401);
    }

    const id = c.req.param('id');
    const db = c.env.DB;

    // 사주 기록 조회 (본인 것만)
    const record = await db
      .prepare(`
        SELECT 
          id, user_id, name, gender, birth_year, birth_month, birth_day, birth_hour,
          time_type, calendar_type, is_leap_month, saju_data, created_at
        FROM saju_records
        WHERE id = ? AND user_id = ?
      `)
      .bind(id, userId)
      .first<{
        id: number;
        user_id: number;
        name: string;
        gender: string;
        birth_year: number;
        birth_month: number;
        birth_day: number;
        birth_hour: number | null;
        time_type: number | null;
        calendar_type: string;
        is_leap_month: number;
        saju_data: string;
        created_at: string;
      }>();

    if (!record) {
      return c.json({ error: '사주 기록을 찾을 수 없습니다.' }, 404);
    }

    // JSON 문자열을 객체로 변환
    let sajuData;
    try {
      sajuData = JSON.parse(record.saju_data);
    } catch (error) {
      sajuData = record.saju_data;
    }

    return c.json({
      success: true,
      record: {
        id: record.id,
        name: record.name,
        gender: record.gender,
        birth_year: record.birth_year,
        birth_month: record.birth_month,
        birth_day: record.birth_day,
        birth_hour: record.birth_hour,
        time_type: record.time_type,
        calendar_type: record.calendar_type,
        is_leap_month: record.is_leap_month === 1,
        saju_data: sajuData,
        created_at: record.created_at,
      },
    });
  } catch (error) {
    console.error('Get saju error:', error);
    return c.json({ error: '사주 조회 중 오류가 발생했습니다.' }, 500);
  }
});

// 사주 삭제
sajuStorage.delete('/:id', async (c) => {
  try {
    const userId = await authenticate(c);
    if (!userId) {
      return c.json({ error: '로그인이 필요합니다.' }, 401);
    }

    const id = c.req.param('id');
    const db = c.env.DB;

    // 본인의 사주 기록만 삭제 가능
    const result = await db
      .prepare('DELETE FROM saju_records WHERE id = ? AND user_id = ?')
      .bind(id, userId)
      .run();

    if (!result.success || result.meta.changes === 0) {
      return c.json({ error: '사주 기록을 삭제할 수 없습니다.' }, 404);
    }

    return c.json({
      success: true,
      message: '사주가 삭제되었습니다.',
    });
  } catch (error) {
    console.error('Delete saju error:', error);
    return c.json({ error: '사주 삭제 중 오류가 발생했습니다.' }, 500);
  }
});

export default sajuStorage;
