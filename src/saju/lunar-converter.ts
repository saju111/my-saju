/**
 * 간단한 음력-양력 변환 테이블 (1900-2050년)
 * 실제로는 더 정확한 라이브러리나 API를 사용하는 것이 좋습니다
 */

interface LunarToSolarResult {
  year: number;
  month: number;
  day: number;
  isValid: boolean;
}

/**
 * 음력을 양력으로 변환 (근사 계산)
 * 참고: 이것은 단순화된 계산입니다. 정확한 계산을 위해서는 
 * 한국천문연구원 API나 전문 라이브러리 사용을 권장합니다.
 */
export function lunarToSolar(
  year: number,
  month: number,
  day: number,
  isLeapMonth: boolean = false
): LunarToSolarResult {
  try {
    // 기본 검증
    if (year < 1900 || year > 2050) {
      return { year, month, day, isValid: false };
    }
    
    if (month < 1 || month > 12 || day < 1 || day > 30) {
      return { year, month, day, isValid: false };
    }

    // 간단한 근사 계산
    // 음력은 대략 양력보다 약 1개월 정도 느립니다
    // 평균적으로 음력 1월 1일 ≈ 양력 1월 21일 ~ 2월 20일
    
    const baseDate = new Date(year, 0, 1); // 양력 1월 1일
    
    // 음력 월을 일수로 변환 (평균 29.5일)
    const lunarDays = (month - 1) * 29.5 + day;
    
    // 대략적인 오프셋 (설날은 보통 1월 21일 ~ 2월 20일 사이)
    const offset = 21; // 평균 오프셋
    
    // 총 일수 계산
    const totalDays = Math.floor(lunarDays + offset);
    
    // 양력 날짜 계산
    const solarDate = new Date(year, 0, totalDays);
    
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
