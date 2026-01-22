import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { calculateSaju } from '../saju/calculator';
import { analyzeSaju } from '../saju/analyzer';

const api = new Hono();

// CORS 설정
api.use('/*', cors());

// 사주 계산 API
api.post('/calculate', async (c) => {
  try {
    const body = await c.req.json();
    const { year, month, day, hour } = body;
    
    // 입력 검증
    if (!year || !month || !day || hour === undefined) {
      return c.json({ error: '생년월일시를 모두 입력해주세요.' }, 400);
    }
    
    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const hourNum = parseInt(hour);
    
    if (isNaN(yearNum) || isNaN(monthNum) || isNaN(dayNum) || isNaN(hourNum)) {
      return c.json({ error: '올바른 날짜를 입력해주세요.' }, 400);
    }
    
    if (yearNum < 1900 || yearNum > 2100) {
      return c.json({ error: '연도는 1900년부터 2100년 사이여야 합니다.' }, 400);
    }
    
    if (monthNum < 1 || monthNum > 12) {
      return c.json({ error: '월은 1부터 12 사이여야 합니다.' }, 400);
    }
    
    if (dayNum < 1 || dayNum > 31) {
      return c.json({ error: '일은 1부터 31 사이여야 합니다.' }, 400);
    }
    
    if (hourNum < 0 || hourNum > 23) {
      return c.json({ error: '시간은 0부터 23 사이여야 합니다.' }, 400);
    }
    
    // 사주 계산
    const saju = calculateSaju(yearNum, monthNum, dayNum, hourNum);
    
    // 사주 분석
    const analysis = analyzeSaju(saju);
    
    return c.json({
      success: true,
      data: analysis
    });
    
  } catch (error) {
    console.error('사주 계산 오류:', error);
    return c.json({ 
      error: '사주 계산 중 오류가 발생했습니다.',
      details: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// 건강 체크
api.get('/health', (c) => {
  return c.json({ status: 'ok', message: 'Saju API is running' });
});

export default api;
