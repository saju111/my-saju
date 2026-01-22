import { SIXTY_JIAZI, HEAVENLY_STEMS, EARTHLY_BRANCHES } from './constants';

/**
 * 음력 변환을 위한 기본 데이터 (1900-2100)
 * 실제로는 더 정확한 음력 변환 라이브러리를 사용해야 하지만,
 * 여기서는 간단한 양력 기반 사주 계산으로 진행합니다.
 */

/**
 * 연주 계산 (년의 간지)
 * 1984년 = 갑자년을 기준으로 계산
 */
export function getYearPillar(year: number): string {
  // 1984년이 갑자년 (60갑자의 첫 번째)
  // 입춘(2월 4일경)을 기준으로 연도가 바뀌지만, 여기서는 단순화
  const baseYear = 1984;
  const index = (year - baseYear) % 60;
  const adjustedIndex = index < 0 ? index + 60 : index;
  return SIXTY_JIAZI[adjustedIndex];
}

/**
 * 월주 계산 (월의 간지)
 * 연간에 따라 월간이 정해집니다
 */
export function getMonthPillar(year: number, month: number): string {
  // 월지는 고정: 인(1월), 묘(2월), 진(3월), 사(4월), 오(5월), 미(6월),
  // 신(7월), 유(8월), 술(9월), 해(10월), 자(11월), 축(12월)
  // 단, 절입일(입춘, 경칩 등)을 고려해야 하지만 여기서는 단순화
  
  const monthBranches = ['인', '묘', '진', '사', '오', '미', '신', '유', '술', '해', '자', '축'];
  const monthBranch = monthBranches[month - 1];
  
  // 연간에 따라 월간이 정해짐 (갑기년: 병인월부터 시작)
  const yearStem = getYearPillar(year)[0];
  const yearStemIndex = HEAVENLY_STEMS.indexOf(yearStem);
  
  // 월간 계산 규칙
  let monthStemIndex;
  if (yearStemIndex === 0 || yearStemIndex === 5) { // 갑, 기년
    monthStemIndex = 2; // 병으로 시작
  } else if (yearStemIndex === 1 || yearStemIndex === 6) { // 을, 경년
    monthStemIndex = 4; // 무로 시작
  } else if (yearStemIndex === 2 || yearStemIndex === 7) { // 병, 신년
    monthStemIndex = 6; // 경으로 시작
  } else if (yearStemIndex === 3 || yearStemIndex === 8) { // 정, 임년
    monthStemIndex = 8; // 임으로 시작
  } else { // 무, 계년
    monthStemIndex = 0; // 갑으로 시작
  }
  
  // 인월부터 시작하므로 (month-1) 더함
  const finalStemIndex = (monthStemIndex + (month - 1)) % 10;
  const monthStem = HEAVENLY_STEMS[finalStemIndex];
  
  return monthStem + monthBranch;
}

/**
 * 일주 계산 (일의 간지)
 * 1900년 1월 1일을 기준으로 계산
 */
export function getDayPillar(year: number, month: number, day: number): string {
  // 1900년 1월 1일은 갑진일 (SIXTY_JIAZI[40])
  const baseDate = new Date(1900, 0, 1);
  const targetDate = new Date(year, month - 1, day);
  
  const daysDiff = Math.floor((targetDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
  const index = (40 + daysDiff) % 60;
  const adjustedIndex = index < 0 ? index + 60 : index;
  
  return SIXTY_JIAZI[adjustedIndex];
}

/**
 * 시주 계산 (시의 간지)
 * 일간에 따라 시간이 정해집니다
 */
export function getHourPillar(dayPillar: string, hour: number): string {
  // 시지는 고정: 자(23-01), 축(01-03), 인(03-05), 묘(05-07),
  // 진(07-09), 사(09-11), 오(11-13), 미(13-15),
  // 신(15-17), 유(17-19), 술(19-21), 해(21-23)
  
  const hourBranches = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  let hourIndex;
  
  if (hour === 23) {
    hourIndex = 0; // 자시
  } else {
    hourIndex = Math.floor((hour + 1) / 2);
  }
  
  const hourBranch = hourBranches[hourIndex];
  
  // 일간에 따라 시간이 정해짐
  const dayStem = dayPillar[0];
  const dayStemIndex = HEAVENLY_STEMS.indexOf(dayStem);
  
  // 시간 계산 규칙
  let hourStemIndex;
  if (dayStemIndex === 0 || dayStemIndex === 5) { // 갑, 기일
    hourStemIndex = 0; // 갑으로 시작
  } else if (dayStemIndex === 1 || dayStemIndex === 6) { // 을, 경일
    hourStemIndex = 2; // 병으로 시작
  } else if (dayStemIndex === 2 || dayStemIndex === 7) { // 병, 신일
    hourStemIndex = 4; // 무로 시작
  } else if (dayStemIndex === 3 || dayStemIndex === 8) { // 정, 임일
    hourStemIndex = 6; // 경으로 시작
  } else { // 무, 계일
    hourStemIndex = 8; // 임으로 시작
  }
  
  // 자시부터 시작하므로 hourIndex 더함
  const finalStemIndex = (hourStemIndex + hourIndex) % 10;
  const hourStem = HEAVENLY_STEMS[finalStemIndex];
  
  return hourStem + hourBranch;
}

/**
 * 사주팔자 전체 계산
 */
export interface SajuData {
  year: string;
  month: string;
  day: string;
  hour: string;
  yearStem: string;
  yearBranch: string;
  monthStem: string;
  monthBranch: string;
  dayStem: string;
  dayBranch: string;
  hourStem: string;
  hourBranch: string;
}

export function calculateSaju(
  year: number,
  month: number,
  day: number,
  hour: number
): SajuData {
  const yearPillar = getYearPillar(year);
  const monthPillar = getMonthPillar(year, month);
  const dayPillar = getDayPillar(year, month, day);
  const hourPillar = getHourPillar(dayPillar, hour);
  
  return {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: hourPillar,
    yearStem: yearPillar[0],
    yearBranch: yearPillar[1],
    monthStem: monthPillar[0],
    monthBranch: monthPillar[1],
    dayStem: dayPillar[0],
    dayBranch: dayPillar[1],
    hourStem: hourPillar[0],
    hourBranch: hourPillar[1]
  };
}
