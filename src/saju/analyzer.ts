import { SajuData } from './calculator';
import { 
  FIVE_ELEMENTS,
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
  YIN_YANG, 
  ELEMENT_GENERATION, 
  ELEMENT_DESTRUCTION,
  ZODIAC_ANIMALS,
  HIDDEN_STEMS,
  HIDDEN_STEMS_DAYS,
  BRANCH_SEASON,
  TWELVE_FORTUNES_TABLE,
  ELEMENT_COLORS,
  SIXTY_JIAZI,
  TWELVE_SPIRITS
} from './constants';
import { getPreviousSolarTerm, getDaysBetween } from './solar-terms';
import { 
  analyzeDayMaster, 
  analyzeElementsDetailed, 
  analyzeBodyStrength,
  DayMasterAnalysis,
  ElementDetailedAnalysis,
  BodyStrength
} from './daymaster-analysis';
import { getDayMasterAnalysisWithAI, type AIEnv } from './ai-daymaster-generator';
import {
  analyzeWealth,
  analyzeLove,
  analyzeCareer,
  analyzeHealth,
  WealthFortune,
  LoveFortune,
  CareerFortune,
  HealthFortune
} from './fortune-analysis';
import {
  generateDaeunDetails,
  DaeunDetail
} from './daeun-detail';
import {
  analyzeTenGod,
  findDominantTenGod,
  TenGodDetail
} from './tengods-analysis';

/**
 * 지장간(地藏干) 계산
 */
export interface HiddenStemsResult {
  year: string[];
  month: string[];
  day: string[];
  hour: string[];
}

export function getHiddenStems(saju: SajuData): HiddenStemsResult {
  return {
    year: HIDDEN_STEMS[saju.yearBranch as keyof typeof HIDDEN_STEMS] || [],
    month: HIDDEN_STEMS[saju.monthBranch as keyof typeof HIDDEN_STEMS] || [],
    day: HIDDEN_STEMS[saju.dayBranch as keyof typeof HIDDEN_STEMS] || [],
    hour: HIDDEN_STEMS[saju.hourBranch as keyof typeof HIDDEN_STEMS] || []
  };
}

/**
 * 12운성(十二運星) 계산
 */
export interface TwelveFortunes {
  year: string;
  month: string;
  day: string;
  hour: string;
}

export function calculateTwelveFortunes(saju: SajuData): TwelveFortunes {
  const dayStem = saju.dayStem;
  const fortuneTable = TWELVE_FORTUNES_TABLE[dayStem as keyof typeof TWELVE_FORTUNES_TABLE];
  
  return {
    year: fortuneTable?.[saju.yearBranch as keyof typeof fortuneTable] || '-',
    month: fortuneTable?.[saju.monthBranch as keyof typeof fortuneTable] || '-',
    day: fortuneTable?.[saju.dayBranch as keyof typeof fortuneTable] || '-',
    hour: fortuneTable?.[saju.hourBranch as keyof typeof fortuneTable] || '-'
  };
}

/**
 * 12신살(十二神殺) 계산 - 일지 기준
 */
export interface TwelveSpirits {
  year: string;
  month: string;
  day: string;
  hour: string;
}

export function calculateTwelveSpirits(saju: SajuData): TwelveSpirits {
  const dayBranch = saju.dayBranch;
  const spiritTable = TWELVE_SPIRITS[dayBranch as keyof typeof TWELVE_SPIRITS];
  
  if (!spiritTable) {
    return { year: '-', month: '-', day: '-', hour: '-' };
  }
  
  return {
    year: spiritTable[saju.yearBranch as keyof typeof spiritTable] || '-',
    month: spiritTable[saju.monthBranch as keyof typeof spiritTable] || '-',
    day: spiritTable[saju.dayBranch as keyof typeof spiritTable] || '-',
    hour: spiritTable[saju.hourBranch as keyof typeof spiritTable] || '-'
  };
}

/**
 * 오행 색상 가져오기
 */
export function getElementColor(char: string): string {
  const element = FIVE_ELEMENTS[char as keyof typeof FIVE_ELEMENTS];
  return ELEMENT_COLORS[element as keyof typeof ELEMENT_COLORS] || '#000000';
}

/**
 * 오행 분석
 */
export interface ElementAnalysis {
  elements: { [key: string]: number };
  strongestElement: string;
  weakestElement: string;
  balance: string;
}

export function analyzeElements(saju: SajuData): ElementAnalysis {
  const elements: { [key: string]: number } = {
    '목': 0,
    '화': 0,
    '토': 0,
    '금': 0,
    '수': 0
  };
  
  // 천간 오행 카운트 (연간, 월간, 일간, 시간)
  [saju.yearStem, saju.monthStem, saju.dayStem, saju.hourStem].forEach(stem => {
    const element = FIVE_ELEMENTS[stem as keyof typeof FIVE_ELEMENTS];
    if (element) {
      elements[element] += 1;
    }
  });
  
  // 지지 오행 카운트 (연지, 월지, 일지, 시지)
  [saju.yearBranch, saju.monthBranch, saju.dayBranch, saju.hourBranch].forEach(branch => {
    const element = FIVE_ELEMENTS[branch as keyof typeof FIVE_ELEMENTS];
    if (element) {
      elements[element] += 1;
    }
  });
  
  // 가장 강한/약한 오행
  let maxElement = '목';
  let minElement = '목';
  let maxCount = elements['목'];
  let minCount = elements['목'];
  
  Object.entries(elements).forEach(([element, count]) => {
    if (count > maxCount) {
      maxCount = count;
      maxElement = element;
    }
    if (count < minCount) {
      minCount = count;
      minElement = element;
    }
  });
  
  // 균형 평가
  const total = Object.values(elements).reduce((a, b) => a + b, 0);
  const average = total / 5;
  const variance = Object.values(elements).reduce((sum, count) => {
    return sum + Math.pow(count - average, 2);
  }, 0) / 5;
  
  let balance = '균형적';
  if (variance > 2) {
    balance = '불균형적 - 조화가 필요함';
  } else if (variance < 0.5) {
    balance = '매우 균형적 - 조화로움';
  }
  
  return {
    elements,
    strongestElement: maxElement,
    weakestElement: minElement,
    balance
  };
}

/**
 * 십성 계산 (일간을 기준으로)
 */
export interface TenGods {
  year: { stem: string; branch: string };
  month: { stem: string; branch: string };
  day: { stem: string; branch: string };
  hour: { stem: string; branch: string };
}

export function calculateTenGods(saju: SajuData): TenGods {
  const dayStemElement = FIVE_ELEMENTS[saju.dayStem as keyof typeof FIVE_ELEMENTS];
  const dayStemYinYang = YIN_YANG[saju.dayStem as keyof typeof YIN_YANG];
  
  const getTenGod = (char: string): string => {
    const element = FIVE_ELEMENTS[char as keyof typeof FIVE_ELEMENTS];
    const yinYang = YIN_YANG[char as keyof typeof YIN_YANG];
    
    // 같은 오행
    if (element === dayStemElement) {
      return yinYang === dayStemYinYang ? '비견(比肩)' : '겁재(劫財)';
    }
    
    // 내가 생하는 오행 (식신/상관) - 음양이 같으면 식신, 다르면 상관
    if (ELEMENT_GENERATION[dayStemElement as keyof typeof ELEMENT_GENERATION] === element) {
      return yinYang === dayStemYinYang ? '식신(食神)' : '상관(傷官)';
    }
    
    // 내가 극하는 오행 (편재/정재) - 음양이 같으면 편재, 다르면 정재
    if (ELEMENT_DESTRUCTION[dayStemElement as keyof typeof ELEMENT_DESTRUCTION] === element) {
      return yinYang === dayStemYinYang ? '편재(偏財)' : '정재(正財)';
    }
    
    // 나를 극하는 오행 (편관/정관) - 음양이 같으면 편관, 다르면 정관
    if (ELEMENT_DESTRUCTION[element as keyof typeof ELEMENT_DESTRUCTION] === dayStemElement) {
      return yinYang === dayStemYinYang ? '편관(偏官)' : '정관(正官)';
    }
    
    // 나를 생하는 오행 (편인/정인) - 음양이 같으면 편인, 다르면 정인
    if (ELEMENT_GENERATION[element as keyof typeof ELEMENT_GENERATION] === dayStemElement) {
      return yinYang === dayStemYinYang ? '편인(偏印)' : '정인(正印)';
    }
    
    return '-';
  };
  
  const getBranchGod = (branch: string): string => {
    // 지지의 주 오행과 음양으로 계산
    return getTenGod(branch);
  };
  
  return {
    year: {
      stem: getTenGod(saju.yearStem),
      branch: getTenGod(saju.yearBranch)
    },
    month: {
      stem: getTenGod(saju.monthStem),
      branch: getTenGod(saju.monthBranch)
    },
    day: {
      stem: '일주(日主)',
      branch: getTenGod(saju.dayBranch) // 일지도 십성 계산
    },
    hour: {
      stem: getTenGod(saju.hourStem),
      branch: getTenGod(saju.hourBranch)
    }
  };
}

/**
 * 기본 성격 분석 (일간 기준)
 */
export function analyzePersonality(saju: SajuData): string {
  const dayStem = saju.dayStem;
  const personalities: { [key: string]: string } = {
    '갑': '큰 나무처럼 곧고 정직하며, 리더십이 있고 추진력이 강합니다. 때로는 고집이 있을 수 있습니다.',
    '을': '초목처럼 부드럽고 유연하며, 섬세하고 적응력이 좋습니다. 배려심이 깊고 예술적 감각이 있습니다.',
    '병': '태양처럼 밝고 열정적이며, 외향적이고 사교성이 좋습니다. 창의적이고 적극적입니다.',
    '정': '촛불처럼 따뜻하고 섬세하며, 예의 바르고 온화합니다. 예술적 감각과 통찰력이 있습니다.',
    '무': '산처럼 든든하고 포용력이 있으며, 책임감이 강하고 신뢰할 수 있습니다. 안정을 추구합니다.',
    '기': '대지처럼 온화하고 포용력이 있으며, 인내심이 강하고 현실적입니다. 근면하고 성실합니다.',
    '경': '바위나 쇠처럼 강하고 결단력이 있으며, 정의감이 강하고 원칙적입니다. 의지가 굳셉니다.',
    '신': '보석처럼 세련되고 감각적이며, 예민하고 분석적입니다. 완벽을 추구하는 경향이 있습니다.',
    '임': '강이나 바다처럼 유연하고 포용력이 있으며, 지혜롭고 통찰력이 있습니다. 적응력이 뛰어납니다.',
    '계': '이슬이나 빗물처럼 섬세하고 차분하며, 지적이고 감수성이 풍부합니다. 내면이 깊습니다.'
  };
  
  return personalities[dayStem] || '특성을 분석할 수 없습니다.';
}

/**
 * 계절과 띠 정보
 */
export interface SeasonalInfo {
  birthSeason: string;
  zodiacAnimal: string;
  yearBranchSeason: string;
}

export function getSeasonalInfo(saju: SajuData): SeasonalInfo {
  return {
    birthSeason: BRANCH_SEASON[saju.monthBranch as keyof typeof BRANCH_SEASON] || '계절 정보 없음',
    zodiacAnimal: ZODIAC_ANIMALS[saju.yearBranch as keyof typeof ZODIAC_ANIMALS] || '띠 정보 없음',
    yearBranchSeason: BRANCH_SEASON[saju.yearBranch as keyof typeof BRANCH_SEASON] || '계절 정보 없음'
  };
}

/**
 * 대운(大運) 계산 - 절기 기준
 */
export interface DaeunPillar {
  age: number;        // 나이
  stem: string;       // 천간
  branch: string;     // 지지
  pillar: string;     // 대운 기둥 (천간+지지)
}

export interface DaeunInfo {
  startAge: number;   // 대운 시작 나이
  direction: string;  // 순행/역행
  pillars: DaeunPillar[];
}

/**
 * 대운 계산 (절기 기준)
 * @param saju 사주 데이터
 * @param gender 성별 ('male' 또는 'female')
 * @param birthYear 출생년도
 * @param birthMonth 출생월
 * @param birthDay 출생일
 * @param birthHour 출생시각 (시간)
 */
export function calculateDaeun(
  saju: SajuData,
  gender: string,
  birthYear: number,
  birthMonth: number,
  birthDay: number,
  birthHour: number
): DaeunInfo {
  // 1. 연간의 음양 확인
  const yearStemYinYang = YIN_YANG[saju.yearStem as keyof typeof YIN_YANG];
  
  // 2. 성별 확인
  const isMale = gender === 'male';
  
  // 3. 방향 설정
  // 양남(陽男) 또는 음녀(陰女): 순행
  // 음남(陰男) 또는 양녀(陽女): 역행
  const isForward = (isMale && yearStemYinYang === '양') || (!isMale && yearStemYinYang === '음');
  const direction = isForward ? '순행(順行)' : '역행(逆行)';
  
  // 4. 절기 데이터베이스에서 태어난 시각 기준 '이전 절기' 시각 호출
  const previousTerm = getPreviousSolarTerm(birthYear, birthMonth, birthDay, birthHour);
  
  // 5. (태어난 시각 - 이전 절기 시각) / 3일 = 대운수 도출
  let startAge = 3; // 기본값
  if (previousTerm) {
    const birthDate = new Date(birthYear, birthMonth - 1, birthDay, birthHour, 0, 0);
    const daysDiff = getDaysBetween(previousTerm.date, birthDate);
    startAge = Math.round(daysDiff / 3);
    
    // 최소 1세, 최대 10세
    startAge = Math.max(1, Math.min(10, startAge));
  }
  
  // 6. 월주(기묘)부터 역방향(또는 순방향)으로 육십갑자 리스트 생성
  const monthPillar = saju.month; // 예: "기묘"
  const monthPillarIndex = SIXTY_JIAZI.indexOf(monthPillar);
  
  if (monthPillarIndex === -1) {
    // 월주를 찾을 수 없는 경우 기본값
    return {
      startAge,
      direction,
      pillars: []
    };
  }
  
  // 대운 기둥 생성 (10년 단위, 8개 대운)
  const pillars: DaeunPillar[] = [];
  
  for (let i = 0; i < 8; i++) {
    let pillarIndex: number;
    
    if (isForward) {
      // 순행: 월주에서 앞으로
      pillarIndex = (monthPillarIndex + i + 1) % 60;
    } else {
      // 역행: 월주에서 뒤로
      pillarIndex = (monthPillarIndex - i - 1 + 60) % 60;
    }
    
    const pillar = SIXTY_JIAZI[pillarIndex];
    const age = startAge + (i * 10);
    
    pillars.push({
      age,
      stem: pillar[0],
      branch: pillar[1],
      pillar: pillar
    });
  }
  
  return {
    startAge,
    direction,
    pillars
  };
}

/**
 * 종합 분석 결과
 */
export interface SajuAnalysis {
  saju: SajuData;
  elements: ElementAnalysis;
  tenGods: TenGods;
  hiddenStems: HiddenStemsResult;
  twelveFortunes: TwelveFortunes;
  twelveSpirits: TwelveSpirits;  // 12신살 추가
  daeun?: DaeunInfo;
  personality: string;
  seasonal: SeasonalInfo;
  
  // 상세 분석 (v4.0 신규)
  dayMasterAnalysis?: DayMasterAnalysis;      // 일주 분석
  elementsDetailed?: ElementDetailedAnalysis[]; // 오행 상세 분석
  bodyStrength?: BodyStrength;                 // 신강/신약 분석
  wealthFortune?: WealthFortune;               // 재물운
  loveFortune?: LoveFortune;                   // 애정운
  careerFortune?: CareerFortune;               // 직업운
  healthFortune?: HealthFortune;               // 건강운
  daeunDetails?: DaeunDetail[];                // 대운 상세 풀이
  tenGodDetails?: TenGodDetail[];              // 십성 상세 분석 (v4.4)
  dominantTenGod?: string;                     // 가장 많은 십성 (v4.4)
}

export async function analyzeSaju(
  saju: SajuData, 
  gender?: string, 
  birthYear?: number,
  birthMonth?: number,
  birthDay?: number,
  birthHour?: number,
  detailed: boolean = true,  // 상세 분석 여부
  env?: AIEnv  // AI API 환경변수
): Promise<SajuAnalysis> {
  const elementsResult = analyzeElements(saju);
  
  const analysis: SajuAnalysis = {
    saju,
    elements: elementsResult,
    tenGods: calculateTenGods(saju),
    hiddenStems: getHiddenStems(saju),
    twelveFortunes: calculateTwelveFortunes(saju),
    twelveSpirits: calculateTwelveSpirits(saju),  // 12신살 추가
    personality: analyzePersonality(saju),
    seasonal: getSeasonalInfo(saju)
  };
  
  // 대운 계산 (성별과 출생년월일시가 제공된 경우)
  if (gender && birthYear && birthMonth && birthDay && birthHour !== undefined) {
    analysis.daeun = calculateDaeun(saju, gender, birthYear, birthMonth, birthDay, birthHour);
  }
  
  // 상세 분석 (v4.0)
  if (detailed) {
    // 일주 분석 - 데이터 없으면 AI로 생성
    const dayMasterResult = analyzeDayMaster(saju.day);
    
    // 데이터가 없는지 확인 (기본 메시지 포함 여부로 판단)
    if (dayMasterResult.character.overview.includes('데이터를 준비 중')) {
      console.log(`[Analyzer] 일주 ${saju.day} 데이터 없음 - AI 생성 시작`);
      try {
        // AI로 실시간 생성
        analysis.dayMasterAnalysis = await getDayMasterAnalysisWithAI(saju.day, env || {});
      } catch (error) {
        console.error(`[Analyzer] AI 생성 실패:`, error);
        // 실패 시 기본 결과 사용
        analysis.dayMasterAnalysis = dayMasterResult;
      }
    } else {
      analysis.dayMasterAnalysis = dayMasterResult;
    }
    
    // 오행 상세 분석
    analysis.elementsDetailed = analyzeElementsDetailed(elementsResult.elements);
    
    // 신강/신약 분석
    analysis.bodyStrength = analyzeBodyStrength(
      saju.dayStem, 
      elementsResult.elements, 
      saju.monthBranch
    );
    
    // 재물운
    analysis.wealthFortune = analyzeWealth(saju, elementsResult.elements);
    
    // 애정운 (성별이 제공된 경우)
    if (gender) {
      analysis.loveFortune = analyzeLove(saju, gender);
    }
    
    // 직업운
    analysis.careerFortune = analyzeCareer(saju, elementsResult.elements);
    
    // 건강운
    analysis.healthFortune = analyzeHealth(saju, elementsResult.elements);
    
    // 대운 상세 풀이 (대운이 계산된 경우)
    if (analysis.daeun) {
      analysis.daeunDetails = generateDaeunDetails(analysis.daeun.pillars, saju);
    }
    
    // 십성 상세 분석 (v4.4)
    const dominantTenGod = findDominantTenGod(analysis.tenGods);
    analysis.dominantTenGod = dominantTenGod;
    
    // 모든 십성에 대한 상세 정보 수집
    const uniqueTenGods = new Set<string>();
    [analysis.tenGods.year.stem, analysis.tenGods.year.branch,
     analysis.tenGods.month.stem, analysis.tenGods.month.branch,
     analysis.tenGods.day.branch,
     analysis.tenGods.hour.stem, analysis.tenGods.hour.branch
    ].forEach(tg => {
      const name = tg.replace(/\(.*\)/, '').trim();
      if (name && name !== '일주' && name !== '일지' && name !== '-') {
        uniqueTenGods.add(name);
      }
    });
    
    analysis.tenGodDetails = Array.from(uniqueTenGods)
      .map(name => analyzeTenGod(name))
      .filter(detail => detail !== null) as TenGodDetail[];
  }
  
  return analysis;
}
