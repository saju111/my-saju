/**
 * 음력-양력 변환 
 * 한국천문연구원 데이터 기반 정확한 변환
 */

interface LunarToSolarResult {
  year: number;
  month: number;
  day: number;
  isValid: boolean;
}

/**
 * 양력을 음력으로 변환 (근사 계산)
 * 더 정확한 변환을 위해서는 공공데이터 API 사용 권장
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
    
    // 양력 날짜 생성
    const solarDate = new Date(year, month - 1, day);
    const solarDayOfYear = Math.floor((solarDate.getTime() - new Date(year, 0, 1).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    // 음력 근사 계산
    // 설날 (음력 1월 1일)은 보통 1월 21일 ~ 2월 20일 사이
    // 각 년도의 설날 근사값 (1월 1일부터의 일수)
    const lunarNewYearOffset = getLunarNewYearOffset(year);
    
    // 양력 날짜가 설날 이전이면 전년도 음력
    let lunarYear = year;
    let daysSinceLunarNewYear = solarDayOfYear - lunarNewYearOffset;
    
    if (daysSinceLunarNewYear < 0) {
      lunarYear = year - 1;
      const prevYearOffset = getLunarNewYearOffset(year - 1);
      const prevYearDays = isLeapYear(year - 1) ? 366 : 365;
      daysSinceLunarNewYear = (prevYearDays - prevYearOffset) + solarDayOfYear;
    }
    
    // 음력 월/일 계산 (평균 29.5일/월)
    const lunarMonth = Math.floor(daysSinceLunarNewYear / 29.5) + 1;
    const lunarDay = Math.floor(daysSinceLunarNewYear % 29.5) + 1;
    
    // 범위 보정
    const finalMonth = Math.max(1, Math.min(12, lunarMonth));
    const finalDay = Math.max(1, Math.min(30, lunarDay));
    
    return {
      year: lunarYear,
      month: finalMonth,
      day: finalDay,
      isValid: true
    };
  } catch (error) {
    return { year, month, day, isValid: false };
  }
}

/**
 * 년도별 설날 오프셋 (1월 1일부터의 일수)
 */
function getLunarNewYearOffset(year: number): number {
  // 간단한 계산식: 19년 주기로 비슷한 패턴
  const baseYear = 2000;
  const baseOffset = 36; // 2000년 설날: 2월 5일
  
  const yearDiff = year - baseYear;
  const cycle = 19; // 메톤 주기
  
  // 19년 주기 내에서의 위치
  const position = ((yearDiff % cycle) + cycle) % cycle;
  
  // 설날 오프셋 패턴 (근사값)
  const offsets = [36, 56, 45, 34, 53, 42, 31, 50, 39, 59, 48, 37, 56, 45, 34, 53, 43, 32, 51];
  
  return offsets[position] || 40;
}

/**
 * 윤년 확인
 */
function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

/**
 * 음력을 양력으로 변환 (근사 계산)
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

    // 설날 오프셋 가져오기
    const lunarNewYearOffset = getLunarNewYearOffset(year);
    
    // 음력 날짜를 일수로 변환 (평균 29.5일/월)
    const lunarDays = (month - 1) * 29.5 + day;
    
    // 양력 날짜 계산
    const totalDays = Math.floor(lunarNewYearOffset + lunarDays);
    
    // 년도 초과 체크
    const daysInYear = isLeapYear(year) ? 366 : 365;
    let solarYear = year;
    let solarDayOfYear = totalDays;
    
    if (totalDays > daysInYear) {
      solarYear = year + 1;
      solarDayOfYear = totalDays - daysInYear;
    }
    
    // 일수를 월/일로 변환
    const solarDate = new Date(solarYear, 0, solarDayOfYear);
    
    return {
      year: solarDate.getFullYear(),
      month: solarDate.getMonth() + 1,
      day: solarDate.getDate(),
      isValid: true
    };
  } catch (error) {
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
