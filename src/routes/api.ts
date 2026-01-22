import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { calculateSaju } from '../saju/calculator';
import { analyzeSaju } from '../saju/analyzer';
import { getComprehensiveAstronomyData } from '../saju/astronomy';
import { lunarToSolar, timeBranchToHour } from '../saju/lunar-converter';

type Bindings = {
  PUBLIC_DATA_API_KEY?: string;
};

const api = new Hono<{ Bindings: Bindings }>();

// CORS 설정
api.use('/*', cors());

// 사주 계산 API
api.post('/calculate', async (c) => {
  try {
    const body = await c.req.json();
    const { 
      name,
      gender,
      year, 
      month, 
      day, 
      hour, 
      timeType,
      calendarType,
      isLeapMonth 
    } = body;
    
    // 기본 입력 검증
    if (!year || !month || !day || (hour === undefined && timeType === undefined)) {
      return c.json({ error: '생년월일시를 모두 입력해주세요.' }, 400);
    }
    
    let yearNum = parseInt(year);
    let monthNum = parseInt(month);
    let dayNum = parseInt(day);
    let hourNum: number;
    
    // 시간 처리 (timeType이 있으면 지지 값, 없으면 hour 값)
    if (timeType !== undefined) {
      hourNum = timeBranchToHour(parseInt(timeType));
    } else {
      hourNum = parseInt(hour);
    }
    
    if (isNaN(yearNum) || isNaN(monthNum) || isNaN(dayNum) || isNaN(hourNum)) {
      return c.json({ error: '올바른 날짜를 입력해주세요.' }, 400);
    }
    
    // 음력인 경우 양력으로 변환
    let inputCalendarType = calendarType || 'solar';
    if (calendarType === 'lunar') {
      const solarDate = lunarToSolar(yearNum, monthNum, dayNum, isLeapMonth === true);
      if (!solarDate.isValid) {
        return c.json({ error: '음력 날짜 변환에 실패했습니다. 날짜를 확인해주세요.' }, 400);
      }
      // 변환된 양력 날짜 사용
      yearNum = solarDate.year;
      monthNum = solarDate.month;
      dayNum = solarDate.day;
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

    // 공공데이터포털 API 키 가져오기
    const apiKey = c.env?.PUBLIC_DATA_API_KEY;
    
    // 천문 데이터 가져오기 (음력 정보 포함)
    const astronomyData = await getComprehensiveAstronomyData(
      yearNum, 
      monthNum, 
      dayNum,
      apiKey
    );
    
    // 사주 계산
    const saju = calculateSaju(
      yearNum, 
      monthNum, 
      dayNum, 
      hourNum,
      astronomyData.lunar
    );
    
    // 사주 분석
    const analysis = analyzeSaju(saju);
    
    return c.json({
      success: true,
      data: {
        ...analysis,
        personalInfo: {
          name: name || '',
          gender: gender || 'male',
          inputCalendarType,
          inputDate: {
            year: parseInt(year),
            month: parseInt(month),
            day: parseInt(day)
          }
        },
        astronomyInfo: {
          lunar: astronomyData.lunar,
          solarTerms: astronomyData.solarTerms,
          apiConnected: !!apiKey && apiKey !== 'your_api_key_here'
        }
      }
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
  const apiKey = c.env?.PUBLIC_DATA_API_KEY;
  return c.json({ 
    status: 'ok', 
    message: 'Saju API is running',
    publicDataApiConfigured: !!apiKey && apiKey !== 'your_api_key_here'
  });
});

export default api;
