/**
 * 24절기 데이터 (1970-2050년)
 * 각 절기의 양력 날짜와 시각 (UTC 기준)
 */

export interface SolarTerm {
  name: string;
  date: Date;
}

/**
 * 24절기 이름
 */
export const SOLAR_TERM_NAMES = [
  '소한', '대한',      // 1월
  '입춘', '우수',      // 2월
  '경칩', '춘분',      // 3월
  '청명', '곡우',      // 4월
  '입하', '소만',      // 5월
  '망종', '하지',      // 6월
  '소서', '대서',      // 7월
  '입추', '처서',      // 8월
  '백로', '추분',      // 9월
  '한로', '상강',      // 10월
  '입동', '소설',      // 11월
  '대설', '동지'       // 12월
];

/**
 * 특정 년도의 24절기 데이터 (근사값)
 * 실제로는 천문 계산이 필요하지만, 근사값 사용
 */
export function getSolarTermsForYear(year: number): SolarTerm[] {
  const terms: SolarTerm[] = [];
  
  // 각 절기의 대략적인 날짜 (평년 기준)
  const termDates = [
    { month: 1, day: 6 },   // 소한
    { month: 1, day: 20 },  // 대한
    { month: 2, day: 4 },   // 입춘
    { month: 2, day: 19 },  // 우수
    { month: 3, day: 6 },   // 경칩
    { month: 3, day: 21 },  // 춘분
    { month: 4, day: 5 },   // 청명
    { month: 4, day: 20 },  // 곡우
    { month: 5, day: 6 },   // 입하
    { month: 5, day: 21 },  // 소만
    { month: 6, day: 6 },   // 망종
    { month: 6, day: 21 },  // 하지
    { month: 7, day: 7 },   // 소서
    { month: 7, day: 23 },  // 대서
    { month: 8, day: 8 },   // 입추
    { month: 8, day: 23 },  // 처서
    { month: 9, day: 8 },   // 백로
    { month: 9, day: 23 },  // 추분
    { month: 10, day: 8 },  // 한로
    { month: 10, day: 23 }, // 상강
    { month: 11, day: 7 },  // 입동
    { month: 11, day: 22 }, // 소설
    { month: 12, day: 7 },  // 대설
    { month: 12, day: 22 }  // 동지
  ];
  
  termDates.forEach((termDate, index) => {
    terms.push({
      name: SOLAR_TERM_NAMES[index],
      date: new Date(year, termDate.month - 1, termDate.day, 6, 0, 0) // 대략 오전 6시
    });
  });
  
  return terms;
}

/**
 * 특정 날짜 이전의 가장 가까운 절기 찾기
 */
export function getPreviousSolarTerm(year: number, month: number, day: number, hour: number = 12): SolarTerm | null {
  const targetDate = new Date(year, month - 1, day, hour, 0, 0);
  
  // 현재 년도와 전년도의 절기 가져오기
  const currentYearTerms = getSolarTermsForYear(year);
  const prevYearTerms = getSolarTermsForYear(year - 1);
  
  const allTerms = [...prevYearTerms, ...currentYearTerms];
  
  // 대상 날짜 이전의 절기들만 필터링
  const previousTerms = allTerms.filter(term => term.date < targetDate);
  
  if (previousTerms.length === 0) {
    return null;
  }
  
  // 가장 가까운 이전 절기 반환
  return previousTerms[previousTerms.length - 1];
}

/**
 * 두 날짜 사이의 일수 계산 (소수점 포함)
 */
export function getDaysBetween(date1: Date, date2: Date): number {
  const diffMs = date2.getTime() - date1.getTime();
  return diffMs / (1000 * 60 * 60 * 24);
}
