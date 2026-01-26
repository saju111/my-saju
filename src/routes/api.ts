import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { calculateSaju } from '../saju/calculator';
import { analyzeSaju } from '../saju/analyzer';
import { getComprehensiveAstronomyData } from '../saju/astronomy';
import { lunarToSolar, timeBranchToHour, hourToTimeBranch } from '../saju/lunar-converter';

type Bindings = {
  DB?: D1Database;
  PUBLIC_DATA_API_KEY?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  GEMINI_API_KEY?: string;
  JWT_SECRET?: string;
};

const api = new Hono<{ Bindings: Bindings }>();

// CORS 설정
api.use('/*', cors());

// 사주 계산 API
api.post('/calculate', async (c) => {
  try {
    const body = await c.req.json();
    console.log('[API] /calculate 요청 받음:', JSON.stringify(body));
    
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
      console.log('[API] 입력 검증 실패:', { year, month, day, hour, timeType });
      return c.json({ error: '생년월일시를 모두 입력해주세요.' }, 400);
    }
    
    let yearNum = parseInt(year);
    let monthNum = parseInt(month);
    let dayNum = parseInt(day);
    let hourNum: number;
    
    // 시간 처리 (timeType이 있으면 지지 값, 없으면 hour 값)
    if (timeType !== undefined) {
      const timeTypeNum = parseInt(timeType);
      if (timeTypeNum === -1) {
        // 시간 모름
        hourNum = -1;
      } else {
        hourNum = timeBranchToHour(timeTypeNum);
      }
    } else {
      hourNum = parseInt(hour);
    }
    
    // 원본 입력 날짜 저장 (음력인 경우를 위해)
    const originalYear = yearNum;
    const originalMonth = monthNum;
    const originalDay = dayNum;
    
    if (isNaN(yearNum) || isNaN(monthNum) || isNaN(dayNum) || (isNaN(hourNum) && hourNum !== -1)) {
      console.log('[API] 날짜 형식 오류:', { yearNum, monthNum, dayNum, hourNum });
      return c.json({ error: '올바른 날짜를 입력해주세요.' }, 400);
    }
    
    console.log('[API] 파싱 완료:', { yearNum, monthNum, dayNum, hourNum, calendarType });
    
    // 음력인 경우 양력으로 변환
    let inputCalendarType = calendarType || 'solar';
    let solarYear = yearNum;
    let solarMonth = monthNum;
    let solarDay = dayNum;
    
    if (calendarType === 'lunar') {
      console.log('[API] 음력 변환 시도:', { yearNum, monthNum, dayNum, isLeapMonth });
      const solarDate = lunarToSolar(yearNum, monthNum, dayNum, isLeapMonth === true);
      console.log('[API] 음력 변환 결과:', solarDate);
      if (!solarDate.isValid) {
        console.log('[API] 음력 변환 실패!');
        return c.json({ error: '음력 날짜 변환에 실패했습니다. 날짜를 확인해주세요.' }, 400);
      }
      // 변환된 양력 날짜 사용
      solarYear = solarDate.year;
      solarMonth = solarDate.month;
      solarDay = solarDate.day;
    }
    
    if (solarYear < 1900 || solarYear > 2100) {
      return c.json({ error: '연도는 1900년부터 2100년 사이여야 합니다.' }, 400);
    }
    
    if (solarMonth < 1 || solarMonth > 12) {
      return c.json({ error: '월은 1부터 12 사이여야 합니다.' }, 400);
    }
    
    if (solarDay < 1 || solarDay > 31) {
      return c.json({ error: '일은 1부터 31 사이여야 합니다.' }, 400);
    }

    // 공공데이터포털 API 키 가져오기
    const apiKey = c.env?.PUBLIC_DATA_API_KEY;
    
    // 천문 데이터 가져오기 (음력 정보 포함 - 양력 기준)
    const astronomyData = await getComprehensiveAstronomyData(
      solarYear, 
      solarMonth, 
      solarDay,
      apiKey
    );
    
    // 사주 계산 (양력 날짜로)
    const saju = calculateSaju(
      solarYear, 
      solarMonth, 
      solarDay, 
      hourNum,
      astronomyData.lunar
    );
    
    // 사주 분석 (성별과 출생년월일시 포함) - async/await 및 env 전달
    const analysis = await analyzeSaju(
      saju, 
      gender, 
      solarYear, 
      solarMonth, 
      solarDay, 
      hourNum,  // -1도 그대로 전달하여 대운 계산 시 처리
      true,  // detailed
      {
        OPENAI_API_KEY: c.env?.OPENAI_API_KEY,
        OPENAI_BASE_URL: c.env?.OPENAI_BASE_URL,
        GEMINI_API_KEY: c.env?.GEMINI_API_KEY
      }
    );
    
    return c.json({
      success: true,
      data: {
        ...analysis,
        personalInfo: {
          name: name || '',
          gender: gender || 'male',
          inputCalendarType,
          // 원본 입력 날짜 (사용자가 입력한 값)
          inputDate: {
            year: originalYear,
            month: originalMonth,
            day: originalDay,
            hour: hourNum,
            timeBranch: hourToTimeBranch(hourNum),
            isLeapMonth: isLeapMonth || false
          },
          // 양력 날짜 (계산에 사용된 값)
          solarDate: {
            year: solarYear,
            month: solarMonth,
            day: solarDay,
            hour: hourNum,
            timeBranch: hourToTimeBranch(hourNum)
          },
          // 음력 날짜 (변환된 값)
          lunarDate: astronomyData.lunar ? {
            year: astronomyData.lunar.year,
            month: astronomyData.lunar.month,
            day: astronomyData.lunar.day,
            hour: hourNum,
            timeBranch: hourToTimeBranch(hourNum),
            isLeapMonth: astronomyData.lunar.isLeapMonth
          } : null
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
