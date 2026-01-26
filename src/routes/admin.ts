import { Hono } from 'hono';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const admin = new Hono<{ Bindings: { DB: D1Database } }>();

// 모든 관리자 API는 인증 + 관리자 권한 필요
admin.use('*', authMiddleware);
admin.use('*', adminMiddleware);

/**
 * 대시보드 통계 조회
 */
admin.get('/dashboard', async (c) => {
  try {
    const db = c.env.DB;

    // 총 사용자 수
    const usersCount = await db.prepare('SELECT COUNT(*) as count FROM users').first();
    
    // 총 사주 기록 수
    const sajuCount = await db.prepare('SELECT COUNT(*) as count FROM saju_records').first();
    
    // 최근 가입자 수 (최근 7일)
    const recentUsers = await db.prepare(`
      SELECT COUNT(*) as count FROM users 
      WHERE created_at >= datetime('now', '-7 days')
    `).first();
    
    // 최근 사주 기록 수 (최근 7일)
    const recentSaju = await db.prepare(`
      SELECT COUNT(*) as count FROM saju_records 
      WHERE created_at >= datetime('now', '-7 days')
    `).first();

    // 일별 가입자 통계 (최근 30일)
    const dailyUsers = await db.prepare(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM users
      WHERE created_at >= datetime('now', '-30 days')
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `).all();

    // 일별 사주 기록 통계 (최근 30일)
    const dailySaju = await db.prepare(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM saju_records
      WHERE created_at >= datetime('now', '-30 days')
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `).all();

    return c.json({
      success: true,
      data: {
        totalUsers: usersCount.count,
        totalSaju: sajuCount.count,
        recentUsers: recentUsers.count,
        recentSaju: recentSaju.count,
        dailyUsers: dailyUsers.results,
        dailySaju: dailySaju.results
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return c.json({ error: '대시보드 데이터를 불러오는데 실패했습니다' }, 500);
  }
});

/**
 * 사용자 목록 조회 (페이지네이션)
 */
admin.get('/users', async (c) => {
  try {
    const db = c.env.DB;
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '20');
    const offset = (page - 1) * limit;

    // 총 사용자 수
    const totalCount = await db.prepare('SELECT COUNT(*) as count FROM users').first();

    // 사용자 목록
    const users = await db.prepare(`
      SELECT 
        id, email, name, role, created_at, updated_at,
        (SELECT COUNT(*) FROM saju_records WHERE user_id = users.id) as saju_count
      FROM users
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).bind(limit, offset).all();

    return c.json({
      success: true,
      data: {
        users: users.results,
        pagination: {
          page,
          limit,
          total: totalCount.count,
          totalPages: Math.ceil(totalCount.count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    return c.json({ error: '사용자 목록을 불러오는데 실패했습니다' }, 500);
  }
});

/**
 * 특정 사용자 조회
 */
admin.get('/users/:id', async (c) => {
  try {
    const db = c.env.DB;
    const userId = c.req.param('id');

    const user = await db.prepare(`
      SELECT id, email, name, role, created_at, updated_at
      FROM users
      WHERE id = ?
    `).bind(userId).first();

    if (!user) {
      return c.json({ error: '사용자를 찾을 수 없습니다' }, 404);
    }

    // 사용자의 사주 기록
    const sajuRecords = await db.prepare(`
      SELECT id, name, gender, birth_year, birth_month, birth_day, 
             calendar_type, created_at
      FROM saju_records
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 10
    `).bind(userId).all();

    return c.json({
      success: true,
      data: {
        user,
        sajuRecords: sajuRecords.results
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    return c.json({ error: '사용자 정보를 불러오는데 실패했습니다' }, 500);
  }
});

/**
 * 사용자 삭제
 */
admin.delete('/users/:id', async (c) => {
  try {
    const db = c.env.DB;
    const userId = c.req.param('id');
    const currentUser = c.get('user');

    // 자기 자신은 삭제할 수 없음
    if (currentUser.userId === parseInt(userId)) {
      return c.json({ error: '자기 자신은 삭제할 수 없습니다' }, 400);
    }

    // 사용자 존재 확인
    const user = await db.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
    if (!user) {
      return c.json({ error: '사용자를 찾을 수 없습니다' }, 404);
    }

    // 사용자 삭제 (CASCADE로 사주 기록도 함께 삭제됨)
    await db.prepare('DELETE FROM users WHERE id = ?').bind(userId).run();

    return c.json({
      success: true,
      message: '사용자가 삭제되었습니다'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return c.json({ error: '사용자 삭제에 실패했습니다' }, 500);
  }
});

/**
 * 사용자 역할 변경
 */
admin.patch('/users/:id/role', async (c) => {
  try {
    const db = c.env.DB;
    const userId = c.req.param('id');
    const { role } = await c.req.json();
    const currentUser = c.get('user');

    if (!role || !['user', 'admin'].includes(role)) {
      return c.json({ error: '유효하지 않은 역할입니다' }, 400);
    }

    // 자기 자신의 역할은 변경할 수 없음
    if (currentUser.userId === parseInt(userId)) {
      return c.json({ error: '자기 자신의 역할은 변경할 수 없습니다' }, 400);
    }

    await db.prepare(`
      UPDATE users 
      SET role = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).bind(role, userId).run();

    return c.json({
      success: true,
      message: '역할이 변경되었습니다'
    });
  } catch (error) {
    console.error('Update role error:', error);
    return c.json({ error: '역할 변경에 실패했습니다' }, 500);
  }
});

/**
 * 사주 기록 목록 조회
 */
admin.get('/saju-records', async (c) => {
  try {
    const db = c.env.DB;
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '20');
    const offset = (page - 1) * limit;

    // 총 기록 수
    const totalCount = await db.prepare('SELECT COUNT(*) as count FROM saju_records').first();

    // 사주 기록 목록
    const records = await db.prepare(`
      SELECT 
        sr.id, sr.name, sr.gender, sr.birth_year, sr.birth_month, 
        sr.birth_day, sr.birth_hour, sr.time_type, sr.calendar_type, sr.created_at,
        u.email as user_email, u.name as user_name
      FROM saju_records sr
      LEFT JOIN users u ON sr.user_id = u.id
      ORDER BY sr.created_at DESC
      LIMIT ? OFFSET ?
    `).bind(limit, offset).all();

    return c.json({
      success: true,
      data: {
        records: records.results,
        pagination: {
          page,
          limit,
          total: totalCount.count,
          totalPages: Math.ceil(totalCount.count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get saju records error:', error);
    return c.json({ error: '사주 기록을 불러오는데 실패했습니다' }, 500);
  }
});

/**
 * 사주 기록 상세 조회
 */
admin.get('/saju-records/:id', async (c) => {
  try {
    const db = c.env.DB;
    const recordId = c.req.param('id');

    const record = await db.prepare(`
      SELECT 
        sr.*,
        u.email as user_email, u.name as user_name
      FROM saju_records sr
      LEFT JOIN users u ON sr.user_id = u.id
      WHERE sr.id = ?
    `).bind(recordId).first();

    if (!record) {
      return c.json({ error: '사주 기록을 찾을 수 없습니다' }, 404);
    }

    // saju_data JSON 파싱
    try {
      record.saju_data = JSON.parse(record.saju_data);
    } catch (e) {
      console.error('JSON parse error:', e);
    }

    return c.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Get saju record error:', error);
    return c.json({ error: '사주 기록을 불러오는데 실패했습니다' }, 500);
  }
});

/**
 * 사주 기록 삭제
 */
admin.delete('/saju-records/:id', async (c) => {
  try {
    const db = c.env.DB;
    const recordId = c.req.param('id');

    // 기록 존재 확인
    const record = await db.prepare('SELECT id FROM saju_records WHERE id = ?').bind(recordId).first();
    if (!record) {
      return c.json({ error: '사주 기록을 찾을 수 없습니다' }, 404);
    }

    await db.prepare('DELETE FROM saju_records WHERE id = ?').bind(recordId).run();

    return c.json({
      success: true,
      message: '사주 기록이 삭제되었습니다'
    });
  } catch (error) {
    console.error('Delete saju record error:', error);
    return c.json({ error: '사주 기록 삭제에 실패했습니다' }, 500);
  }
});

/**
 * 시스템 정보 조회
 */
admin.get('/system', async (c) => {
  try {
    const db = c.env.DB;

    // 데이터베이스 크기 정보 (SQLite)
    const dbInfo = await db.prepare('SELECT * FROM pragma_database_list').all();

    // 테이블 목록
    const tables = await db.prepare(`
      SELECT name, sql 
      FROM sqlite_master 
      WHERE type='table' 
      ORDER BY name
    `).all();

    return c.json({
      success: true,
      data: {
        database: dbInfo.results,
        tables: tables.results,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Get system info error:', error);
    return c.json({ error: '시스템 정보를 불러오는데 실패했습니다' }, 500);
  }
});

export default admin;
