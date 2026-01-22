import { SajuData } from './calculator';
import { 
  FIVE_ELEMENTS, 
  YIN_YANG, 
  ELEMENT_GENERATION, 
  ELEMENT_DESTRUCTION,
  ZODIAC_ANIMALS,
  HIDDEN_STEMS,
  HIDDEN_STEMS_DAYS,
  BRANCH_SEASON,
  TWELVE_FORTUNES_TABLE,
  ELEMENT_COLORS
} from './constants';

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
  
  // 천간 오행 카운트
  [saju.yearStem, saju.monthStem, saju.dayStem, saju.hourStem].forEach(stem => {
    const element = FIVE_ELEMENTS[stem as keyof typeof FIVE_ELEMENTS];
    elements[element] += 1;
  });
  
  // 지지 오행 카운트
  [saju.yearBranch, saju.monthBranch, saju.dayBranch, saju.hourBranch].forEach(branch => {
    const element = FIVE_ELEMENTS[branch as keyof typeof FIVE_ELEMENTS];
    elements[element] += 1;
  });
  
  // 지장간 오행 카운트 (지지의 숨은 천간들)
  const branches = [saju.yearBranch, saju.monthBranch, saju.dayBranch, saju.hourBranch];
  branches.forEach(branch => {
    const hiddenStems = HIDDEN_STEMS[branch as keyof typeof HIDDEN_STEMS];
    if (hiddenStems) {
      hiddenStems.forEach(stem => {
        const element = FIVE_ELEMENTS[stem as keyof typeof FIVE_ELEMENTS];
        // 지장간은 가중치를 낮게 (0.5)
        elements[element] += 0.5;
      });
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
  if (variance > 4) {
    balance = '불균형적 - 조화가 필요함';
  } else if (variance < 1) {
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
  
  const getTenGod = (stem: string): string => {
    const element = FIVE_ELEMENTS[stem as keyof typeof FIVE_ELEMENTS];
    const yinYang = YIN_YANG[stem as keyof typeof YIN_YANG];
    
    // 같은 오행
    if (element === dayStemElement) {
      return yinYang === dayStemYinYang ? '비견(比肩)' : '겁재(劫財)';
    }
    
    // 내가 생하는 오행 (식신/상관)
    if (ELEMENT_GENERATION[dayStemElement as keyof typeof ELEMENT_GENERATION] === element) {
      return yinYang === dayStemYinYang ? '식신(食神)' : '상관(傷官)';
    }
    
    // 내가 극하는 오행 (편재/정재)
    if (ELEMENT_DESTRUCTION[dayStemElement as keyof typeof ELEMENT_DESTRUCTION] === element) {
      return yinYang === dayStemYinYang ? '편재(偏財)' : '정재(正財)';
    }
    
    // 나를 극하는 오행 (편관/정관)
    if (ELEMENT_DESTRUCTION[element as keyof typeof ELEMENT_DESTRUCTION] === dayStemElement) {
      return yinYang === dayStemYinYang ? '편관(偏官)' : '정관(正官)';
    }
    
    // 나를 생하는 오행 (편인/정인)
    if (ELEMENT_GENERATION[element as keyof typeof ELEMENT_GENERATION] === dayStemElement) {
      return yinYang === dayStemYinYang ? '편인(偏印)' : '정인(正印)';
    }
    
    return '-';
  };
  
  const getBranchGod = (branch: string): string => {
    // 지지의 주 오행으로 계산
    return getTenGod(branch);
  };
  
  return {
    year: {
      stem: getTenGod(saju.yearStem),
      branch: getBranchGod(saju.yearBranch)
    },
    month: {
      stem: getTenGod(saju.monthStem),
      branch: getBranchGod(saju.monthBranch)
    },
    day: {
      stem: '일주(日主)',
      branch: '일지'
    },
    hour: {
      stem: getTenGod(saju.hourStem),
      branch: getBranchGod(saju.hourBranch)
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
 * 종합 분석 결과
 */
export interface SajuAnalysis {
  saju: SajuData;
  elements: ElementAnalysis;
  tenGods: TenGods;
  hiddenStems: HiddenStemsResult;
  twelveFortunes: TwelveFortunes;
  personality: string;
  seasonal: SeasonalInfo;
}

export function analyzeSaju(saju: SajuData): SajuAnalysis {
  return {
    saju,
    elements: analyzeElements(saju),
    tenGods: calculateTenGods(saju),
    hiddenStems: getHiddenStems(saju),
    twelveFortunes: calculateTwelveFortunes(saju),
    personality: analyzePersonality(saju),
    seasonal: getSeasonalInfo(saju)
  };
}
