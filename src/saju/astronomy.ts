/**
 * 한국천문연구원 특일정보 API 연동 모듈
 * 공공데이터포털: https://www.data.go.kr/
 * API: 한국천문연구원_특일 정보
 */

export interface LunarDate {
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
}

export interface SolarTermDate {
  name: string;
  date: Date;
}

export interface AstronomyData {
  solar: {
    year: number;
    month: number;
    day: number;
  };
  lunar: LunarDate | null;
  solarTerms: SolarTermDate[];
}

/**
 * 공공데이터포털 API 호출
 */
export async function getAstronomyData(
  year: number,
  month: number,
  apiKey?: string
): Promise<AstronomyData | null> {
  if (!apiKey || apiKey === 'your_api_key_here') {
    console.warn('공공데이터포털 API 키가 설정되지 않았습니다. 기본 로직을 사용합니다.');
    return null;
  }

  try {
    const solYear = year.toString();
    const solMonth = month.toString().padStart(2, '0');
    
    // 한국천문연구원 특일정보 API 엔드포인트
    const apiUrl = 'http://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo';
    const params = new URLSearchParams({
      serviceKey: apiKey,
      solYear: solYear,
      solMonth: solMonth,
      numOfRows: '100',
      pageNo: '1',
      _type: 'json'
    });

    const response = await fetch(`${apiUrl}?${params.toString()}`);
    
    if (!response.ok) {
      console.error('API 호출 실패:', response.status, response.statusText);
      return null;
    }

    const data = await response.json();
    
    // API 응답 파싱 (실제 응답 구조에 맞게 조정 필요)
    if (data.response?.body?.items?.item) {
      const items = Array.isArray(data.response.body.items.item) 
        ? data.response.body.items.item 
        : [data.response.body.items.item];
      
      // 24절기 정보 추출
      const solarTerms: SolarTermDate[] = items
        .filter((item: any) => item.dateName?.includes('절기'))
        .map((item: any) => ({
          name: item.dateName,
          date: parseDate(item.locdate)
        }));

      return {
        solar: { year, month, day: 1 },
        lunar: null, // 음력 정보는 별도 API로 처리 필요
        solarTerms
      };
    }

    return null;
  } catch (error) {
    console.error('공공데이터포털 API 호출 오류:', error);
    return null;
  }
}

/**
 * 양력을 음력으로 변환 (간단한 근사값)
 * 실제로는 더 정확한 알고리즘이나 API가 필요합니다
 */
export function solarToLunar(
  year: number,
  month: number,
  day: number
): LunarDate {
  // 이것은 매우 간단한 근사값입니다
  // 실제 음력 변환은 복잡한 천문 계산이 필요합니다
  
  // 대략적인 음력 계산 (평균 29.5일 주기)
  const solarDate = new Date(year, month - 1, day);
  const baseDate = new Date(year, 0, 1);
  const daysDiff = Math.floor((solarDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // 음력 월 계산 (대략)
  const lunarMonth = Math.floor(daysDiff / 29.5) + 1;
  const lunarDay = (daysDiff % 29) + 1;
  
  return {
    year: year,
    month: Math.min(lunarMonth, 12),
    day: Math.min(lunarDay, 30),
    isLeapMonth: false
  };
}

/**
 * 날짜 문자열을 Date 객체로 변환
 */
function parseDate(dateStr: string): Date {
  const year = parseInt(dateStr.substring(0, 4));
  const month = parseInt(dateStr.substring(4, 6)) - 1;
  const day = parseInt(dateStr.substring(6, 8));
  return new Date(year, month, day);
}

/**
 * 24절기 정보 (고정값 - API 실패시 대체)
 */
export const SOLAR_TERMS_APPROXIMATE: { [key: number]: { [key: string]: number } } = {
  1: { '소한': 6, '대한': 20 },
  2: { '입춘': 4, '우수': 19 },
  3: { '경칩': 6, '춘분': 21 },
  4: { '청명': 5, '곡우': 20 },
  5: { '입하': 6, '소만': 21 },
  6: { '망종': 6, '하지': 21 },
  7: { '소서': 7, '대서': 23 },
  8: { '입추': 8, '처서': 23 },
  9: { '백로': 8, '추분': 23 },
  10: { '한로': 8, '상강': 23 },
  11: { '입동': 7, '소설': 22 },
  12: { '대설': 7, '동지': 22 }
};

/**
 * 입춘 날짜 가져오기 (대략적)
 */
export function getIpchunDate(year: number): Date {
  // 입춘은 대략 2월 4일경 (오차 ±1일)
  return new Date(year, 1, 4); // 2월 4일
}

/**
 * 해당 날짜가 입춘 이전인지 확인
 */
export function isBeforeIpchun(year: number, month: number, day: number): boolean {
  const targetDate = new Date(year, month - 1, day);
  const ipchunDate = getIpchunDate(year);
  return targetDate < ipchunDate;
}

/**
 * 사주 계산을 위한 실제 년도 가져오기 (입춘 기준)
 */
export function getActualYearForSaju(year: number, month: number, day: number): number {
  // 입춘 이전이면 전년도로 계산
  if (isBeforeIpchun(year, month, day)) {
    return year - 1;
  }
  return year;
}

/**
 * 음력 정보를 포함한 종합 데이터 가져오기
 */
export async function getComprehensiveAstronomyData(
  year: number,
  month: number,
  day: number,
  apiKey?: string
): Promise<AstronomyData> {
  const apiData = await getAstronomyData(year, month, apiKey);
  const lunar = solarToLunar(year, month, day);

  return {
    solar: { year, month, day },
    lunar,
    solarTerms: apiData?.solarTerms || []
  };
}
