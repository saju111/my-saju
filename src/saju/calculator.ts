import { SIXTY_JIAZI, HEAVENLY_STEMS, EARTHLY_BRANCHES } from './constants';
import { getActualYearForSaju } from './astronomy';
import { Solar } from 'lunar-javascript';

/**
 * 연주 계산 (년의 간지)
 * 1984년 = 갑자년을 기준으로 계산
 * 입춘을 기준으로 연도 결정
 */
export function getYearPillar(year: number, month: number, day: number): string {
  // 입춘 기준으로 실제 사주 년도 결정
  const actualYear = getActualYearForSaju(year, month, day);
  
  // 1984년이 갑자년 (60갑자의 첫 번째)
  const baseYear = 1984;
  const index = (actualYear - baseYear) % 60;
  const adjustedIndex = index < 0 ? index + 60 : index;
  return SIXTY_JIAZI[adjustedIndex];
}

/**
 * 월주 계산 (월의 간지)
 * 연간에 따라 월간이 정해집니다
 * 절입일을 고려한 계산
 */
export function getMonthPillar(year: number, month: number, day: number): string {
  // 실제 사주 년도 (입춘 기준)
  const actualYear = getActualYearForSaju(year, month, day);
  
  // 월지 배정 (입춘부터 시작)
  // 인월(2월 입춘~), 묘월(3월 경칩~), 진월(4월 청명~), 사월(5월 입하~),
  // 오월(6월 망종~), 미월(7월 소서~), 신월(8월 입추~), 유월(9월 백로~),
  // 술월(10월 한로~), 해월(11월 입동~), 자월(12월 대설~), 축월(1월 소한~)
  
  const monthBranches = ['인', '묘', '진', '사', '오', '미', '신', '유', '술', '해', '자', '축'];
  
  // 월 인덱스 계산 (2월 입춘부터 0번 인덱스)
  let monthIndex;
  if (month === 1 || (month === 2 && day < 4)) {
    // 1월이나 입춘 이전 2월 = 축월 (전년도 12월)
    monthIndex = 11;
  } else {
    // 2월 입춘부터 시작
    monthIndex = (month - 2 + 12) % 12;
  }
  
  const monthBranch = monthBranches[monthIndex];
  
  // 연간에 따라 월간이 정해짐 (갑기년: 병인월부터 시작)
  const yearStem = getYearPillar(actualYear, 2, 5)[0]; // 2월 5일 기준으로 연간 추출
  const yearStemIndex = HEAVENLY_STEMS.indexOf(yearStem);
  
  // 월간 계산 규칙 (인월을 기준으로)
  let monthStemIndex;
  if (yearStemIndex === 0 || yearStemIndex === 5) { // 갑, 기년
    monthStemIndex = 2; // 병으로 시작 (병인월)
  } else if (yearStemIndex === 1 || yearStemIndex === 6) { // 을, 경년
    monthStemIndex = 4; // 무로 시작 (무인월)
  } else if (yearStemIndex === 2 || yearStemIndex === 7) { // 병, 신년
    monthStemIndex = 6; // 경으로 시작 (경인월)
  } else if (yearStemIndex === 3 || yearStemIndex === 8) { // 정, 임년
    monthStemIndex = 8; // 임으로 시작 (임인월)
  } else { // 무, 계년
    monthStemIndex = 0; // 갑으로 시작 (갑인월)
  }
  
  // 인월부터 시작하므로 monthIndex 더함
  const finalStemIndex = (monthStemIndex + monthIndex) % 10;
  const monthStem = HEAVENLY_STEMS[finalStemIndex];
  
  return monthStem + monthBranch;
}

/**
 * 일주 계산 (일의 간지)
 * 1900년 1월 1일을 기준으로 계산
 */
export function getDayPillar(year: number, month: number, day: number): string {
  // 1900년 1월 1일은 갑술일 (SIXTY_JIAZI[10])
  const baseDate = new Date(1900, 0, 1);
  const targetDate = new Date(year, month - 1, day);
  
  const daysDiff = Math.floor((targetDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
  const index = (10 + daysDiff) % 60;
  const adjustedIndex = index < 0 ? index + 60 : index;
  
  return SIXTY_JIAZI[adjustedIndex];
}

/**
 * 시주 계산 (시의 간지)
 * 일간에 따라 시간이 정해집니다
 * hour가 -1이면 시간 모름
 */
export function getHourPillar(dayPillar: string, hour: number): string {
  // 시간 모름인 경우
  if (hour < 0) {
    return '??';
  }
  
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
  lunarInfo?: {
    year: number;
    month: number;
    day: number;
    isLeapMonth: boolean;
  };
  isBeforeIpchun?: boolean;
  eightCharData?: {
    yearHideGan: string[];
    monthHideGan: string[];
    dayHideGan: string[];
    timeHideGan: string[];
    yearDiShi: string;
    monthDiShi: string;
    dayDiShi: string;
    timeDiShi: string;
    yearShiShenGan: string;
    monthShiShenGan: string;
    dayShiShenGan: string;
    timeShiShenGan: string;
    yearShiShenZhi: string;
    monthShiShenZhi: string;
    dayShiShenZhi: string;
    timeShiShenZhi: string;
  };
}

export function calculateSaju(
  year: number,
  month: number,
  day: number,
  hour: number,
  lunarInfo?: any
): SajuData {
  // lunar-javascript 라이브러리 사용하여 정확한 사주 계산
  // hour가 있으면 Solar.fromYmdHms로 시간 포함하여 생성
  let solar;
  if (hour >= 0) {
    // 30분 보정 적용: 시주는 30분 단위로 구분
    // 자시(23:30~01:30), 축시(01:30~03:30), ...
    // 입력된 시간에서 30분을 빼서 lunar-javascript에 전달
    // 예: 01:00 입력 → 00:30으로 계산 → 자시
    // 예: 01:30 입력 → 01:00으로 계산 → 축시
    solar = Solar.fromYmdHms(year, month, day, hour, 30, 0);
  } else {
    solar = Solar.fromYmd(year, month, day);
  }
  
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  
  // 년주, 월주, 일주, 시주 (절기 기준으로 정확하게 계산됨)
  const yearPillar = eightChar.getYear();
  const monthPillar = eightChar.getMonth();
  const dayPillar = eightChar.getDay();
  const hourPillar = hour >= 0 ? eightChar.getTime() : '??';
  
  // 시간 모름인 경우
  const isTimeUnknown = hour < 0 || hourPillar === '??';
  
  // eightChar에서 필요한 데이터만 추출 (순환 참조 방지)
  const eightCharData = {
    yearHideGan: eightChar.getYearHideGan(),
    monthHideGan: eightChar.getMonthHideGan(),
    dayHideGan: eightChar.getDayHideGan(),
    timeHideGan: eightChar.getTimeHideGan(),
    yearDiShi: eightChar.getYearDiShi(),
    monthDiShi: eightChar.getMonthDiShi(),
    dayDiShi: eightChar.getDayDiShi(),
    timeDiShi: eightChar.getTimeDiShi(),
    yearShiShenGan: eightChar.getYearShiShenGan(),
    monthShiShenGan: eightChar.getMonthShiShenGan(),
    dayShiShenGan: eightChar.getDayShiShenGan(),
    timeShiShenGan: eightChar.getTimeShiShenGan(),
    yearShiShenZhi: eightChar.getYearShiShenZhi(),
    monthShiShenZhi: eightChar.getMonthShiShenZhi(),
    dayShiShenZhi: eightChar.getDayShiShenZhi(),
    timeShiShenZhi: eightChar.getTimeShiShenZhi()
  };
  
  return {
    year: yearPillar,
    month: monthPillar,
    day: dayPillar,
    hour: isTimeUnknown ? '시간모름' : hourPillar,
    yearStem: yearPillar[0],
    yearBranch: yearPillar[1],
    monthStem: monthPillar[0],
    monthBranch: monthPillar[1],
    dayStem: dayPillar[0],
    dayBranch: dayPillar[1],
    hourStem: isTimeUnknown ? '?' : hourPillar[0],
    hourBranch: isTimeUnknown ? '?' : hourPillar[1],
    lunarInfo,
    isBeforeIpchun: month < 2 || (month === 2 && day < 4),
    eightCharData: eightCharData // 순환 참조 방지: 필요한 데이터만 포함
  };
}
