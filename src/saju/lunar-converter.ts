/**
 * 음력-양력 변환 
 * lunar-javascript 라이브러리 사용
 */

import { Lunar, Solar } from 'lunar-javascript';
import { LUNAR_NEW_YEAR_DATES } from './lunar-data';

interface LunarToSolarResult {
  year: number;
  month: number;
  day: number;
  isValid: boolean;
  isLeapMonth?: boolean;
}

/**
 * 해당 년도 음력 1월 1일(설날)이 양력으로 몇 번째 날인지 계산
 */
function getLunarNewYearOffset(year: number): number {
  const lunarNewYear = LUNAR_NEW_YEAR_DATES[year];
  if (!lunarNewYear) {
    return 0; // 데이터 없으면 0 반환
  }
  
  // 1월 1일부터 설날까지의 일수 계산
  const daysInMonths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (isLeapYear(year)) {
    daysInMonths[1] = 29; // 윤년이면 2월은 29일
  }
  
  let dayOfYear = lunarNewYear.day;
  for (let i = 0; i < lunarNewYear.month - 1; i++) {
    dayOfYear += daysInMonths[i];
  }
  
  return dayOfYear;
}

/**
 * 윤년 판별
 */
function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * 양력을 음력으로 변환 (lunar-javascript 라이브러리 사용)
 */
export function solarToLunar(
  year: number,
  month: number,
  day: number
): LunarToSolarResult {
  try {
    // 기본 검증
    if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
      return { year, month, day, isValid: false };
    }
    
    console.log('[solarToLunar] 입력:', { year, month, day });
    
    // lunar-javascript 라이브러리 사용
    const solar = Solar.fromYmd(year, month, day);
    const lunar = solar.getLunar();
    
    // 윤달 여부 확인 (getMonthInChinese()에 "闰"이 포함되면 윤달)
    const monthInChinese = lunar.getMonthInChinese();
    const isLeapMonth = monthInChinese.includes('闰');
    
    const result = {
      year: lunar.getYear(),
      month: lunar.getMonth(),
      day: lunar.getDay(),
      isValid: true,
      isLeapMonth
    };
    
    console.log('[solarToLunar] 결과:', result);
    
    return result;
  } catch (error) {
    console.error('[solarToLunar] 변환 실패:', error);
    return { year, month, day, isValid: false };
  }
}

/**
 * 음력을 양력으로 변환 (lunar-javascript 라이브러리 사용)
 */
export function lunarToSolar(
  year: number,
  month: number,
  day: number,
  isLeapMonth: boolean = false
): LunarToSolarResult {
  try {
    // 기본 검증
    if (year < 1900 || year > 2100) {
      return { year, month, day, isValid: false };
    }
    
    if (month < 1 || month > 12 || day < 1 || day > 30) {
      return { year, month, day, isValid: false };
    }

    // lunar-javascript 라이브러리 사용
    const lunar = Lunar.fromYmd(year, month, day);
    const solar = lunar.getSolar();
    
    return {
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      isValid: true
    };
  } catch (error) {
    console.error('[lunarToSolar] 변환 실패:', error);
    return { year, month, day, isValid: false };
  }
}

/**
 * 12지지 시간 변환표
 */
export const TIME_BRANCHES = [
  { name: '자시(子時)', value: 0, range: '23:00-01:00', hour: 0 },
  { name: '축시(丑時)', value: 1, range: '01:00-03:00', hour: 1 },
  { name: '인시(寅時)', value: 2, range: '03:00-05:00', hour: 3 },
  { name: '묘시(卯時)', value: 3, range: '05:00-07:00', hour: 5 },
  { name: '진시(辰時)', value: 4, range: '07:00-09:00', hour: 7 },
  { name: '사시(巳時)', value: 5, range: '09:00-11:00', hour: 9 },
  { name: '오시(午時)', value: 6, range: '11:00-13:00', hour: 11 },
  { name: '미시(未時)', value: 7, range: '13:00-15:00', hour: 13 },
  { name: '신시(申時)', value: 8, range: '15:00-17:00', hour: 15 },
  { name: '유시(酉時)', value: 9, range: '17:00-19:00', hour: 17 },
  { name: '술시(戌時)', value: 10, range: '19:00-21:00', hour: 19 },
  { name: '해시(亥時)', value: 11, range: '21:00-23:00', hour: 21 }
];

/**
 * 시간(hour)을 지지로 변환
 */
export function hourToTimeBranch(hour: number): string {
  if (hour === 23) {
    return '자시(子時)';
  }
  const index = Math.floor((hour + 1) / 2);
  return TIME_BRANCHES[index]?.name || '자시(子時)';
}

/**
 * 지지 값을 시간으로 변환
 */
export function timeBranchToHour(branchValue: number): number {
  const branch = TIME_BRANCHES.find(b => b.value === branchValue);
  return branch ? branch.hour : 0;
}
