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
  TWELVE_SPIRITS,
  BRANCH_HANJA_TO_HANGUL,
  STEM_HANJA_TO_HANGUL,
  BRANCH_HANGUL_TO_HANJA,
  STEM_HANGUL_TO_HANJA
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
  // eightCharData가 있으면 lunar-javascript 데이터 사용
  if (saju.eightCharData) {
    return {
      year: saju.eightCharData.yearHideGan || [],
      month: saju.eightCharData.monthHideGan || [],
      day: saju.eightCharData.dayHideGan || [],
      hour: saju.eightCharData.timeHideGan || []
    };
  }
  
  // fallback: 기존 로직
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
  // eightCharData가 있으면 lunar-javascript 데이터 사용
  if (saju.eightCharData) {
    return {
      year: saju.eightCharData.yearDiShi || '-',
      month: saju.eightCharData.monthDiShi || '-',
      day: saju.eightCharData.dayDiShi || '-',
      hour: saju.eightCharData.timeDiShi || '-'
    };
  }
  
  // fallback: 기존 로직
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
  // 한자를 한글로 변환
  const dayBranchHangul = BRANCH_HANJA_TO_HANGUL[saju.dayBranch] || saju.dayBranch;
  const yearBranchHangul = BRANCH_HANJA_TO_HANGUL[saju.yearBranch] || saju.yearBranch;
  const monthBranchHangul = BRANCH_HANJA_TO_HANGUL[saju.monthBranch] || saju.monthBranch;
  const hourBranchHangul = BRANCH_HANJA_TO_HANGUL[saju.hourBranch] || saju.hourBranch;
  
  const spiritTable = TWELVE_SPIRITS[dayBranchHangul];
  
  if (!spiritTable) {
    return { year: '-', month: '-', day: '-', hour: '-' };
  }
  
  return {
    year: spiritTable[yearBranchHangul] || '-',
    month: spiritTable[monthBranchHangul] || '-',
    day: spiritTable[dayBranchHangul] || '-',
    hour: spiritTable[hourBranchHangul] || '-'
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
 * 십성 이름 정규화 (七杀 → 偏官 등)
 */
function normalizeTenGodName(name: string): string {
  const mapping: { [key: string]: string } = {
    '七杀': '偏官',
    '七殺': '偏官',
    '劫财': '劫财',
    '劫財': '劫财'
  };
  return mapping[name] || name;
}

/**
 * 한자 십성을 한글로 변환
 */
function tenGodHanjaToHangul(hanja: string): string {
  const mapping: { [key: string]: string } = {
    '比肩': '비견',
    '劫财': '겁재',
    '劫財': '겁재',
    '食神': '식신',
    '伤官': '상관',
    '傷官': '상관',
    '偏财': '편재',
    '偏財': '편재',
    '正财': '정재',
    '正財': '정재',
    '偏官': '편관',
    '七杀': '편관',  // 칠살 → 편관
    '七殺': '편관',
    '正官': '정관',
    '偏印': '편인',
    '正印': '정인'
  };
  return mapping[hanja] || hanja;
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
  // eightCharData가 있으면 lunar-javascript의 십성 데이터 사용 (더 정확함)
  if (saju.eightCharData) {
    const normalizeWithParens = (name: string) => {
      const normalized = normalizeTenGodName(name);
      const hangul = tenGodHanjaToHangul(normalized);
      return hangul + '(' + normalized + ')';
    };
    
    return {
      year: {
        stem: normalizeWithParens(saju.eightCharData.yearShiShenGan),
        branch: Array.isArray(saju.eightCharData.yearShiShenZhi) 
          ? normalizeWithParens(saju.eightCharData.yearShiShenZhi[0])
          : normalizeWithParens(saju.eightCharData.yearShiShenZhi)
      },
      month: {
        stem: normalizeWithParens(saju.eightCharData.monthShiShenGan),
        branch: Array.isArray(saju.eightCharData.monthShiShenZhi)
          ? normalizeWithParens(saju.eightCharData.monthShiShenZhi[0])
          : normalizeWithParens(saju.eightCharData.monthShiShenZhi)
      },
      day: {
        stem: '일주(日主)',
        branch: Array.isArray(saju.eightCharData.dayShiShenZhi)
          ? normalizeWithParens(saju.eightCharData.dayShiShenZhi[0])
          : normalizeWithParens(saju.eightCharData.dayShiShenZhi)
      },
      hour: {
        stem: normalizeWithParens(saju.eightCharData.timeShiShenGan),
        branch: Array.isArray(saju.eightCharData.timeShiShenZhi)
          ? normalizeWithParens(saju.eightCharData.timeShiShenZhi[0])
          : normalizeWithParens(saju.eightCharData.timeShiShenZhi)
      }
    };
  }
  
  // fallback: 기존 계산 로직 (한글만 지원)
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
 * 기본 성격 분석 (일간 기준) - 30줄 이상 상세 분석
 */
export function analyzePersonality(saju: SajuData): string {
  // 한자를 한글로 변환
  const dayStemHanja = saju.dayStem;
  const dayStem = STEM_HANJA_TO_HANGUL[dayStemHanja] || dayStemHanja;
  
  const personalities: { [key: string]: string } = {
    '갑': `갑목(甲木) 일간은 큰 나무, 거목과 같은 기상을 가진 사람입니다.
하늘을 향해 곧게 뻗어나가는 큰 나무처럼 정직하고 곧은 성품을 지니고 있으며, 거짓이나 꾸밈없이 솔직하게 살아갑니다.
리더십이 뛰어나고 앞장서서 일을 이끌어가는 추진력이 강하며, 자신의 신념과 원칙을 중요하게 여깁니다.

강한 의지력과 굳건한 정신력으로 목표를 향해 나아가며, 어려움이 있어도 쉽게 포기하지 않는 끈기가 있습니다.
정의감이 강하고 불의를 보면 참지 못하는 성향이 있어, 옳은 일을 위해서는 과감하게 행동합니다.
책임감이 강하고 맡은 일은 끝까지 완수하려는 의지가 있으며, 주변 사람들로부터 신뢰를 받습니다.

독립심이 강하고 자기 주도적이며, 남에게 의지하기보다는 스스로의 힘으로 문제를 해결하려 합니다.
창의적이고 진취적인 사고방식을 가지고 있어 새로운 분야를 개척하거나 혁신적인 일을 시도하는 것을 두려워하지 않습니다.
대범하고 포용력이 있어 작은 일에 연연하지 않으며, 큰 그림을 보고 판단하는 능력이 있습니다.

하지만 고집이 세고 자기 주장이 강해 타인의 의견을 수용하기 어려울 수 있으며, 융통성이 부족할 수 있습니다.
때로는 지나치게 직선적이고 강직하여 주변 사람들과 마찰이 생길 수 있으니 부드러움과 유연함을 기르는 것이 좋습니다.
자존심이 강하고 권위를 중시하는 경향이 있어, 자신의 위치와 명예를 지키려는 욕구가 큽니다.

대인관계에서는 진실하고 신의를 지키며, 한 번 맺은 인연을 소중히 여기고 오래 유지하려 노력합니다.
리더로서의 자질이 뛰어나 조직이나 단체를 이끄는 역할을 잘 수행하며, 많은 사람들을 이끌고 목표를 달성하는 능력이 있습니다.
건강하고 활력이 넘치며 긍정적인 에너지로 주변을 밝게 만들고, 어려운 상황에서도 희망을 잃지 않는 낙관성을 가지고 있습니다.

직업적으로는 경영자, CEO, 정치가, 군인, 법조인, 교육자 등 권위와 리더십이 필요한 분야에서 능력을 발휘합니다.
자영업이나 창업을 통해 자신만의 사업을 일구는 것도 적합하며, 새로운 분야를 개척하는 선구자적 역할을 할 수 있습니다.
큰 나무가 세월이 흐르며 더욱 단단해지듯, 갑목 일간은 나이가 들수록 더욱 원숙해지고 깊이가 생기는 특징이 있습니다.

재물운은 꾸준하고 안정적이며, 정직한 노력을 통해 재산을 축적하는 경향이 있습니다.
애정운에서는 진지하고 책임감 있게 관계를 대하며, 한 번 사랑하면 깊고 오래가는 관계를 추구합니다.
전반적으로 갑목 일간은 하늘을 향해 쭉쭉 뻗어나가는 큰 나무처럼 성장하고 발전하는 인생을 살아가며, 많은 사람들에게 그늘과 쉼터를 제공하는 존재입니다.

건강 관리에서는 간, 담, 근육, 인대 등 목(木)에 해당하는 부위를 주의해야 하며, 스트레스를 잘 관리하고 규칙적인 운동으로 체력을 유지하는 것이 좋습니다.
갑목의 기운을 잘 활용하면 사회적으로 큰 성공을 거두고 많은 사람들에게 존경받는 인물이 될 수 있습니다.`,

    '을': `을목(乙木) 일간은 풀이나 꽃, 넝쿨처럼 유연하고 부드러운 성품을 가진 사람입니다.
감나무나 덩굴식물처럼 유연하게 환경에 적응하며, 어떤 상황에서도 살아남는 강한 생명력을 지니고 있습니다.
섬세하고 세심하며 타인의 감정을 잘 읽고 배려하는 능력이 뛰어나, 대인관계에서 조화롭고 원만한 관계를 유지합니다.

예술적 감각과 미적 감수성이 풍부하여 아름다움을 추구하고 창조하는 재능이 있으며, 음악, 미술, 문학, 디자인 등의 분야에서 능력을 발휘합니다.
겸손하고 온화한 성격으로 남을 앞세우고 자신은 뒤에서 조용히 돕는 스타일이며, 과시하거나 자랑하지 않는 겸양의 미덕을 가지고 있습니다.
적응력이 뛰어나 새로운 환경이나 변화에 빠르게 적응하며, 융통성 있게 상황을 대처하는 능력이 있습니다.

인내심이 강하고 참을성이 있어 어려운 상황에서도 묵묵히 견디며, 시간이 지나면 자연스럽게 문제가 해결되기를 기다릴 줄 압니다.
관찰력이 예리하고 통찰력이 있어 사람의 마음이나 상황의 본질을 꿰뚫어보는 능력이 있으며, 이를 바탕으로 적절한 대응을 합니다.
협력적이고 팀워크를 중시하며, 혼자보다는 함께 일할 때 더 큰 능력을 발휘하는 경향이 있습니다.

하지만 우유부단하고 결정을 내리는 데 시간이 오래 걸릴 수 있으며, 너무 많은 것을 고려하다 기회를 놓칠 수 있습니다.
자기 주장이 약하고 타인의 의견에 쉽게 흔들릴 수 있어, 때로는 자신의 생각을 분명히 표현하고 주장하는 용기가 필요합니다.
지나치게 섬세하고 예민하여 작은 일에도 상처를 받거나 스트레스를 받을 수 있으니, 내면의 강인함을 기르는 것이 중요합니다.

대인관계에서는 친절하고 부드러운 태도로 많은 사람들에게 호감을 사며, 깊이 있는 우정을 맺고 오래 유지합니다.
감정이 풍부하고 감수성이 예민하여 예술 활동이나 창작 활동을 통해 자신의 감정을 표현하는 것을 즐깁니다.
배려심이 깊고 타인을 도와주는 것을 기쁨으로 여기며, 봉사 정신이 있어 사회적으로 의미 있는 일에 참여하는 것을 좋아합니다.

직업적으로는 예술가, 디자이너, 작가, 음악가, 상담사, 교사, 간호사, 사회복지사 등 섬세함과 배려가 필요한 분야에서 적성을 발휘합니다.
조직 내에서는 조율자나 중재자 역할을 잘 수행하며, 갈등을 완화하고 조화를 만들어내는 능력이 뛰어납니다.
꽃이 계절에 따라 아름답게 피어나듯, 을목 일간은 시간이 지나며 자신만의 독특한 매력과 개성을 발산합니다.

재물운은 꾸준하고 안정적이나 크게 욕심내지 않으며, 자신에게 필요한 만큼만 가지려는 경향이 있습니다.
애정운에서는 섬세하고 로맨틱하며 상대방을 배려하고 이해하는 따뜻한 사랑을 하며, 안정적이고 조화로운 관계를 추구합니다.
전반적으로 을목 일간은 유연하고 부드러우면서도 강한 생명력을 지닌 풀처럼, 어떤 환경에서도 자신만의 아름다움을 피워내는 인생을 살아갑니다.

건강 관리에서는 간, 담, 신경계를 주의해야 하며, 스트레스를 적절히 해소하고 충분한 휴식을 취하는 것이 중요합니다.
을목의 유연함과 섬세함을 잘 활용하면 많은 사람들에게 위로와 감동을 주는 예술가나 치유자로서의 역할을 훌륭히 수행할 수 있습니다.`,

    '병': `병화(丙火) 일간은 태양처럼 밝고 열정적이며 활기찬 에너지를 가진 사람입니다.
태양이 모든 것을 비추듯 긍정적이고 낙천적인 성격으로 주변을 밝게 만들며, 어디를 가든 분위기를 활기차게 만드는 능력이 있습니다.
외향적이고 사교적이며 사람들과 어울리는 것을 좋아하고, 넓은 인맥을 형성하며 리더십을 발휘합니다.

열정적이고 적극적이어서 하고 싶은 일이 있으면 즉시 실행에 옮기며, 빠른 추진력과 행동력으로 목표를 달성합니다.
창의적이고 아이디어가 풍부하여 새로운 것을 만들어내는 것을 즐기며, 예술이나 엔터테인먼트 분야에서도 재능을 발휘합니다.
정의감이 강하고 불의를 보면 참지 못하며, 약자를 돕고 보호하려는 마음이 큽니다.

솔직하고 직선적인 성격으로 자신의 감정과 생각을 숨기지 않고 표현하며, 거짓이나 가식을 싫어합니다.
대범하고 호탕하여 작은 일에 연연하지 않으며, 실수나 실패를 했어도 빠르게 털어버리고 다시 일어서는 회복력이 있습니다.
활동적이고 역동적이어서 가만히 앉아 있는 것을 답답해하며, 끊임없이 움직이고 도전하는 것을 즐깁니다.

하지만 성급하고 충동적이어서 신중하지 못한 결정을 내릴 수 있으며, 계획 없이 행동하다가 문제가 생길 수 있습니다.
인내심이 부족하고 지루함을 잘 못 참아, 한 가지 일을 오래 지속하기 어려울 수 있으며 쉽게 싫증을 느낄 수 있습니다.
감정 기복이 있고 화를 잘 내는 경향이 있어, 감정 조절을 잘해야 하며 순간의 분노로 인한 실수를 조심해야 합니다.

대인관계에서는 밝고 활발한 성격으로 많은 사람들에게 인기가 있으며, 리더나 중심 인물이 되는 경우가 많습니다.
관대하고 후덕하여 주변 사람들을 잘 챙기고 베푸는 것을 좋아하며, 어려운 사람을 보면 도와주려는 마음이 큽니다.
표현력이 풍부하고 말을 잘하여 대중 앞에서 연설하거나 발표하는 것을 두려워하지 않으며, 사람들을 설득하는 능력이 뛰어납니다.

직업적으로는 연예인, 방송인, 강사, 영업인, 마케터, 이벤트 기획자, 정치가 등 대중과 소통하고 사람들 앞에 서는 직업에 적합합니다.
리더십을 발휘할 수 있는 경영자나 관리자 역할도 잘 수행하며, 새로운 사업이나 프로젝트를 시작하는 것에도 능합니다.
태양이 매일 떠오르듯, 병화 일간은 매일 새로운 열정과 에너지로 삶을 살아가며 끊임없이 도전하고 성장합니다.

재물운은 활동적인 방식으로 돈을 벌며, 사업이나 투자를 통해 큰 수익을 올릴 수 있으나 관리를 잘해야 합니다.
애정운에서는 열정적이고 로맨틱하며 상대방에게 많은 사랑과 관심을 표현하고, 밝고 즐거운 관계를 만들어갑니다.
전반적으로 병화 일간은 태양처럼 밝고 따뜻한 빛으로 많은 사람들에게 희망과 에너지를 주는 존재로 살아갑니다.

건강 관리에서는 심장, 혈액순환계, 소화기를 주의해야 하며, 과로를 피하고 충분한 휴식을 취하는 것이 중요합니다.
병화의 열정과 활력을 잘 활용하면 많은 사람들을 이끌고 큰 성공을 거두며, 세상을 밝게 비추는 리더가 될 수 있습니다.`,

    '정': `정화(丁火) 일간은 촛불이나 별빛처럼 은은하고 따뜻한 빛을 내는 사람입니다.
태양처럼 강렬하지는 않지만 어둠 속에서 소중한 빛을 제공하며, 주변 사람들에게 따뜻한 위로와 희망을 줍니다.
섬세하고 예민한 감수성을 지니고 있어 예술적 재능이 뛰어나며, 음악, 미술, 문학 등 창작 활동에서 능력을 발휘합니다.

온화하고 부드러운 성격으로 사람들에게 친근하게 다가가며, 따뜻한 말과 행동으로 타인을 위로하고 치유하는 능력이 있습니다.
예의 바르고 격식을 차리며 품위를 지키려 노력하고, 전통이나 문화를 존중하는 보수적인 면모도 있습니다.
통찰력과 직관력이 뛰어나 사람의 마음이나 상황의 본질을 꿰뚫어보는 능력이 있으며, 이를 바탕으로 현명한 판단을 합니다.

집중력이 강하고 한 가지 일에 몰두하는 능력이 있어, 연구나 학문, 전문 분야에서 깊이 있는 성과를 낼 수 있습니다.
신중하고 계획적이며 충동적이지 않아, 결정을 내리기 전에 충분히 고민하고 준비합니다.
내면의 세계가 풍부하고 깊이가 있어 철학적이고 사색적인 성향을 가지고 있으며, 정신적인 가치를 중요하게 여깁니다.

하지만 지나치게 섬세하고 예민하여 작은 일에도 상처를 받거나 고민이 많을 수 있으며, 스트레스를 잘 관리해야 합니다.
우유부단하고 결정을 내리는 데 시간이 오래 걸릴 수 있으며, 완벽을 추구하다가 기회를 놓칠 수 있습니다.
소심하고 조심스러운 편이어서 대담한 도전이나 위험을 감수하는 것을 어려워할 수 있으니, 용기를 가지고 도전하는 자세가 필요합니다.

대인관계에서는 진지하고 깊이 있는 관계를 선호하며, 피상적인 만남보다는 소수의 사람과 깊은 유대를 맺는 것을 좋아합니다.
배려심이 깊고 타인의 감정에 공감하는 능력이 뛰어나, 상담이나 치유 분야에서도 능력을 발휘할 수 있습니다.
감정 표현이 풍부하고 로맨틱한 면이 있어 예술적 감성을 지닌 사람들과 잘 어울리며, 문화 활동을 즐깁니다.

직업적으로는 예술가, 작가, 음악가, 상담사, 심리치료사, 연구원, 교사, 종교인 등 섬세함과 깊이가 필요한 분야에 적합합니다.
조명이나 인테리어, 디자인 등 빛과 관련된 분야에서도 재능을 발휘할 수 있으며, 아름다움을 창조하는 일에 흥미를 느낍니다.
촛불이 은은하게 타오르듯, 정화 일간은 조용하지만 깊이 있게 자신의 길을 걸어가며 주변을 밝힙니다.

재물운은 안정적이고 꾸준하며, 정직하고 성실한 방법으로 재산을 모으는 경향이 있습니다.
애정운에서는 섬세하고 로맨틱하며 깊은 사랑을 하고, 한 번 사랑하면 오래가는 진지한 관계를 추구합니다.
전반적으로 정화 일간은 촛불처럼 은은하지만 따뜻한 빛으로 주변 사람들에게 위로와 희망을 주는 존재입니다.

건강 관리에서는 심장, 눈, 혈액 등을 주의해야 하며, 스트레스를 잘 관리하고 충분한 수면과 휴식을 취하는 것이 중요합니다.
정화의 섬세함과 깊이를 잘 활용하면 예술이나 학문 분야에서 큰 성취를 이루며, 많은 사람들에게 감동과 영감을 줄 수 있습니다.`,

    '무': `무토(戊土) 일간은 높은 산이나 견고한 성벽처럼 든든하고 안정적인 사람입니다.
대지와 같이 포용력이 넓고 깊어 많은 것을 받아들이고 품을 수 있으며, 믿음직하고 신뢰할 수 있는 존재입니다.
책임감이 강하고 의무를 다하며, 맡은 일은 끝까지 완수하려는 성실함과 근면함을 가지고 있습니다.

성격이 온후하고 인자하여 타인을 배려하고 돕는 것을 자연스럽게 여기며, 주변 사람들에게 안정감을 줍니다.
원칙과 질서를 중시하고 규칙을 잘 지키며, 사회적 규범과 도덕을 중요하게 생각하는 보수적인 면모가 있습니다.
인내심이 강하고 참을성이 있어 어려운 상황에서도 묵묵히 견디며, 시간이 지나면 좋은 결과가 온다는 것을 압니다.

신중하고 계획적이며 충동적이지 않아, 결정을 내리기 전에 충분히 고민하고 준비합니다.
현실적이고 실용적인 사고방식을 가지고 있어 꿈이나 이상보다는 현실에 기반한 판단을 하며, 안정을 추구합니다.
리더십이 있고 조직을 안정적으로 이끄는 능력이 있으며, 구성원들을 잘 통합하고 조화를 이루게 합니다.

하지만 융통성이 부족하고 고집이 세서 자신의 방식을 고집하는 경향이 있으며, 변화를 수용하는 데 시간이 걸립니다.
보수적이고 새로운 것에 대한 거부감이 있어, 혁신이나 변화가 필요한 상황에서 뒤처질 수 있으니 개방적인 자세가 필요합니다.
지나치게 신중하여 결정을 미루거나 기회를 놓칠 수 있으며, 때로는 과감한 도전도 필요합니다.

대인관계에서는 진중하고 신뢰할 수 있는 사람으로 인식되며, 한 번 맺은 인연을 오래 유지하고 소중히 여깁니다.
포용력이 있어 다양한 사람들을 받아들이고 조화롭게 지내며, 갈등을 조정하고 중재하는 역할을 잘 수행합니다.
가족과 공동체를 중시하고 소속감을 중요하게 여기며, 자신이 속한 집단의 안정과 발전을 위해 헌신합니다.

직업적으로는 건설업, 부동산, 농업, 행정, 관리직, 공무원, 교육자 등 안정성과 신뢰가 중요한 분야에 적합합니다.
조직 내에서 중심 역할을 하며 안정적으로 운영하는 능력이 뛰어나고, 장기적인 계획을 세우고 실행하는 데 능숙합니다.
산이 오랜 세월 그 자리를 지키듯, 무토 일간은 자신의 위치에서 꾸준히 노력하며 안정적으로 성장합니다.

재물운은 꾸준하고 안정적이며, 정직한 노동과 성실한 관리를 통해 재산을 축적하는 경향이 있습니다.
애정운에서는 진지하고 책임감 있게 관계를 대하며, 안정적이고 장기적인 관계를 추구하고 가정을 중시합니다.
전반적으로 무토 일간은 높은 산처럼 든든하고 변하지 않는 신뢰로 많은 사람들에게 의지가 되는 존재입니다.

건강 관리에서는 위장, 비장, 소화기를 주의해야 하며, 규칙적인 식사와 적절한 운동으로 건강을 유지하는 것이 중요합니다.
무토의 안정성과 포용력을 잘 활용하면 조직의 리더나 사회의 중추로서 많은 사람들에게 신뢰받고 존경받는 인물이 될 수 있습니다.`,

    '기': `기토(己土) 일간은 대지나 전답처럼 부드럽고 비옥하며 생명을 키우는 사람입니다.
땅이 만물을 키우듯 타인을 돕고 키우는 것을 기쁨으로 여기며, 헌신적이고 봉사하는 마음을 가지고 있습니다.
온화하고 친절하며 겸손한 성격으로 사람들에게 편안함을 주고, 어디서나 환영받는 존재입니다.

현실적이고 실용적인 사고방식을 가지고 있어 꿈이나 이상보다는 현실에 기반한 판단을 하며, 실생활에 필요한 것을 중시합니다.
근면하고 성실하며 꾸준히 노력하는 성향으로, 작은 일도 소홀히 하지 않고 성심성의껏 수행합니다.
인내심이 강하고 끈기가 있어 어려운 상황에서도 포기하지 않고 묵묵히 자신의 길을 걸어갑니다.

세심하고 꼼꼼하여 디테일을 놓치지 않으며, 계획을 세우고 체계적으로 일을 처리하는 능력이 있습니다.
배려심이 깊고 타인의 필요를 잘 파악하여 도와주며, 봉사 정신이 있어 사회적으로 의미 있는 일에 참여합니다.
안정과 평화를 추구하며 갈등을 싫어하고, 조화로운 환경을 만들기 위해 노력합니다.

하지만 지나치게 타인을 배려하다가 자신의 필요나 욕구를 소홀히 할 수 있으며, 자기주장이 약할 수 있습니다.
소심하고 걱정이 많아 지나치게 신중하거나 우유부단한 면이 있으며, 결정을 내리는 데 시간이 걸릴 수 있습니다.
변화를 두려워하고 안정을 선호하여 새로운 도전이나 모험을 꺼리는 경향이 있으니, 때로는 과감함도 필요합니다.

대인관계에서는 친절하고 배려심 깊은 사람으로 많은 사람들에게 호감을 사며, 오래가는 우정을 맺습니다.
협력적이고 팀워크를 중시하며 혼자보다는 함께 일할 때 더 큰 능력을 발휘하고, 조직 내에서 조화를 만들어냅니다.
가족이나 친구, 동료를 소중히 여기고 관계를 돈독히 하며, 신뢰와 믿음으로 관계를 유지합니다.

직업적으로는 농업, 원예, 요리, 간호, 복지, 교육, 행정, 서비스업 등 사람을 돕고 돌보는 분야에 적합합니다.
세심한 손길이 필요한 수공예나 제과제빵, 미용, 정리정돈 전문가 등의 분야에서도 능력을 발휘할 수 있습니다.
대지가 씨앗을 받아 식물을 키우듯, 기토 일간은 타인의 성장과 발전을 도우며 보람을 느낍니다.

재물운은 꾸준하고 안정적이며, 성실한 노력을 통해 조금씩 재산을 모으는 경향이 있습니다.
애정운에서는 헌신적이고 배려심 깊은 사랑을 하며, 상대방을 잘 돌보고 안정적인 가정을 꾸리는 데 힘씁니다.
전반적으로 기토 일간은 대지처럼 부드럽고 비옥하게 주변 사람들을 키우고 지원하는 존재로 살아갑니다.

건강 관리에서는 위장, 소화기, 비장을 주의해야 하며, 규칙적인 식사와 스트레스 관리가 중요합니다.
기토의 부드러움과 헌신을 잘 활용하면 많은 사람들에게 사랑받고 필요로 하는 소중한 존재가 될 수 있습니다.`,

    '경': `경금(庚金) 일간은 바위나 쇠, 날카로운 도끼처럼 강하고 굳센 사람입니다.
강철처럼 단단하고 강인한 의지력을 지니고 있으며, 어떤 어려움이 와도 쉽게 굴하지 않는 정신력이 있습니다.
정의감이 강하고 원칙과 규칙을 중시하며, 옳고 그름을 명확히 구분하고 불의를 참지 못하는 성향이 있습니다.

결단력이 있고 과감하게 행동하며, 우유부단하지 않고 빠르게 결정을 내리고 실행에 옮깁니다.
책임감이 강하고 맡은 일은 끝까지 완수하려는 의지가 있으며, 신뢰할 수 있는 사람으로 인식됩니다.
리더십이 뛰어나고 강한 카리스마로 사람들을 이끌며, 조직을 엄격하고 효율적으로 관리하는 능력이 있습니다.

솔직하고 직선적인 성격으로 자신의 생각을 숨기지 않고 표현하며, 거짓이나 가식을 싫어합니다.
용기가 있고 대담하여 위험을 무릅쓰고 도전하는 것을 두려워하지 않으며, 개척 정신이 있습니다.
명예와 자존심을 중시하고 자신의 위치와 권위를 지키려는 욕구가 크며, 인정받고 싶어 합니다.

하지만 지나치게 강직하고 융통성이 부족하여 타인과 마찰이 생길 수 있으며, 부드러움이 필요합니다.
고집이 세고 자기 주장이 강해 타인의 의견을 수용하기 어려울 수 있으니, 열린 마음으로 경청하는 자세가 중요합니다.
냉정하고 감정 표현이 서툴러 차갑게 보일 수 있으나, 내면은 따뜻하고 의리가 있는 사람입니다.

대인관계에서는 명확하고 직선적인 의사소통을 하며, 진실하고 신의를 지키는 관계를 중시합니다.
강한 신념과 원칙으로 사람들에게 신뢰를 주지만, 때로는 지나치게 엄격하거나 권위적으로 보일 수 있습니다.
의리와 충성심이 있어 한 번 맺은 인연을 소중히 여기고, 필요할 때 과감하게 도와주는 의리 있는 모습을 보입니다.

직업적으로는 군인, 경찰, 법조인, 의사, 엔지니어, 기계 관련, 금속 가공, 운동선수 등 강인함과 전문성이 필요한 분야에 적합합니다.
리더나 관리자 역할을 잘 수행하며 조직을 엄격하고 효율적으로 운영하고, 위기 상황에서 빠른 판단과 결단을 내립니다.
쇠가 단련될수록 더욱 강해지듯, 경금 일간은 어려움을 겪을수록 더욱 강해지고 성숙해집니다.

재물운은 강한 추진력으로 재물을 얻을 수 있으나, 과감한 투자나 사업에서 주의가 필요합니다.
애정운에서는 진지하고 책임감 있게 관계를 대하며, 한 번 사랑하면 깊고 진실된 사랑을 하고 가정을 책임집니다.
전반적으로 경금 일간은 강철처럼 강하고 굳세게 자신의 길을 걸어가며, 많은 사람들에게 의지가 되는 존재입니다.

건강 관리에서는 폐, 대장, 피부, 뼈를 주의해야 하며, 규칙적인 운동과 적절한 휴식이 중요합니다.
경금의 강인함과 결단력을 잘 활용하면 큰 성공을 거두고 사회적으로 중요한 역할을 하는 리더가 될 수 있습니다.`,

    '신': `신금(辛金) 일간은 보석이나 귀금속처럼 세련되고 고귀한 품격을 지닌 사람입니다.
보석이 다듬어질수록 빛나듯 섬세하고 정교하며, 아름다움과 완벽함을 추구하는 성향이 있습니다.
예민하고 감각적이며 미적 감수성이 뛰어나, 아름다운 것을 좋아하고 세련된 취향을 가지고 있습니다.

분석력과 판단력이 뛰어나 사물의 본질을 꿰뚫어보는 능력이 있으며, 복잡한 문제를 논리적으로 해결합니다.
완벽주의 성향이 있어 일을 세밀하고 정확하게 처리하며, 높은 품질과 기준을 유지하려 노력합니다.
지적이고 명석하며 학습 능력이 뛰어나, 새로운 지식이나 기술을 빠르게 습득하고 활용합니다.

신중하고 계획적이며 충동적이지 않아, 결정을 내리기 전에 충분히 고민하고 분석합니다.
원칙과 질서를 중시하고 규칙을 잘 지키며, 체계적이고 조직적으로 일을 처리하는 능력이 있습니다.
고상하고 품위를 유지하려 하며 격식과 예의를 중요하게 여기고, 자신의 이미지와 명예를 소중히 합니다.

하지만 지나치게 완벽을 추구하다가 스트레스를 받거나 일의 진행이 느려질 수 있으며, 융통성이 부족할 수 있습니다.
예민하고 섬세하여 작은 일에도 상처를 받거나 고민이 많을 수 있으니, 마음의 평정을 유지하는 것이 중요합니다.
비판적이고 까다로운 면이 있어 타인이나 자신에 대해 높은 기준을 적용하며, 이로 인해 관계에서 어려움을 겪을 수 있습니다.

대인관계에서는 선택적이고 소수의 사람과 깊이 있는 관계를 맺으며, 피상적인 만남보다는 진정성 있는 관계를 선호합니다.
세련되고 품위 있는 태도로 사람들에게 호감을 주지만, 때로는 거리감이 느껴질 수 있으니 친근함을 더하는 것이 좋습니다.
충고를 잘하고 조언을 주는 능력이 있으나, 지나치게 비판적이지 않도록 주의하며 격려와 칭찬도 함께 해야 합니다.

직업적으로는 보석상, 귀금속 디자이너, 회계사, 금융 전문가, 변호사, 컨설턴트, 분석가, 평론가 등 전문성과 정교함이 필요한 분야에 적합합니다.
예술이나 디자인, 패션 분야에서도 세련된 감각을 발휘할 수 있으며, 품질과 완벽함이 중요한 일에 능숙합니다.
보석이 연마되어 빛나듯, 신금 일간은 자신을 갈고닦으며 더욱 세련되고 능력 있는 사람으로 성장합니다.

재물운은 안정적이고 체계적인 관리를 통해 재산을 축적하며, 투자나 재테크에도 능숙합니다.
애정운에서는 섬세하고 로맨틱하며 품위 있는 사랑을 추구하고, 상대방에 대한 기준이 높을 수 있습니다.
전반적으로 신금 일간은 보석처럼 세련되고 고귀한 품격으로 주변 사람들에게 존경과 신뢰를 받는 존재입니다.

건강 관리에서는 폐, 호흡기, 피부를 주의해야 하며, 스트레스를 잘 관리하고 충분한 휴식을 취하는 것이 중요합니다.
신금의 섬세함과 완벽함을 잘 활용하면 전문 분야에서 최고의 전문가가 되어 많은 사람들에게 인정받을 수 있습니다.`,

    '임': `임수(壬水) 일간은 큰 강이나 바다처럼 넓고 깊으며 포용력 있는 사람입니다.
물이 모든 것을 담고 흐르듯 유연하고 적응력이 뛰어나며, 다양한 상황과 사람들을 수용하는 능력이 있습니다.
지혜롭고 통찰력이 있어 사물의 본질을 꿰뚫어보며, 깊이 있는 사고와 철학적인 성향을 지니고 있습니다.

대범하고 호탕하며 작은 일에 연연하지 않고, 넓은 아량과 포용력으로 많은 사람들을 끌어안습니다.
진취적이고 모험을 즐기며 새로운 것에 도전하는 것을 두려워하지 않고, 변화를 두려워하지 않는 용기가 있습니다.
사교적이고 외향적이어서 사람들과 어울리는 것을 좋아하며, 넓은 인맥을 형성하고 다양한 분야에서 활동합니다.

활동적이고 역동적이어서 한곳에 머무르기보다는 끊임없이 움직이고 변화하며, 새로운 경험을 추구합니다.
리더십이 있고 사람들을 이끄는 능력이 뛰어나며, 카리스마와 영향력으로 많은 사람들을 감동시킵니다.
직관력과 통찰력이 뛰어나 빠르게 상황을 판단하고 적절한 대응을 하며, 위기 관리 능력이 있습니다.

하지만 지나치게 자유로운 성향으로 인해 한 가지 일에 집중하지 못하고 산만할 수 있으며, 끈기가 부족할 수 있습니다.
성급하고 충동적인 면이 있어 신중하지 못한 결정을 내릴 수 있으니, 계획과 준비를 충분히 하는 것이 중요합니다.
변덕스럽고 일관성이 부족하여 주변 사람들을 혼란스럽게 할 수 있으니, 책임감을 가지고 약속을 지켜야 합니다.

대인관계에서는 개방적이고 친근하게 사람들을 대하며, 누구와도 금방 친해지는 능력이 있습니다.
관대하고 베푸는 것을 좋아하여 주변 사람들을 잘 챙기고, 어려운 사람을 보면 도와주려는 마음이 큽니다.
깊이 있는 대화를 즐기고 철학적이거나 추상적인 주제에 관심이 많으며, 지적인 교류를 선호합니다.

직업적으로는 무역, 여행, 운송, 물류, 해운, 외교, 국제 업무, 컨설팅, 강사, 연예인 등 활동적이고 변화가 많은 분야에 적합합니다.
물과 관련된 산업이나 유통, 마케팅, 영업 등에서도 능력을 발휘하며, 사람들과 소통하고 연결하는 일에 능숙합니다.
강물이 흐르며 다양한 풍경을 만나듯, 임수 일간은 끊임없이 움직이며 다양한 경험과 성장을 합니다.

재물운은 유동적이고 활발하게 돈이 들어오지만 나가는 것도 많아, 재무 관리를 잘해야 합니다.
애정운에서는 열정적이고 로맨틱하며 다양한 만남을 즐기지만, 진정한 사랑을 찾으면 깊고 진실된 관계를 유지합니다.
전반적으로 임수 일간은 큰 강처럼 넓고 깊게 흐르며 많은 사람들에게 풍요와 기회를 제공하는 존재입니다.

건강 관리에서는 신장, 방광, 생식기, 귀를 주의해야 하며, 과로를 피하고 충분한 수분 섭취와 휴식이 중요합니다.
임수의 유연함과 포용력을 잘 활용하면 다양한 분야에서 큰 성공을 거두고, 많은 사람들에게 영향력을 행사하는 리더가 될 수 있습니다.`,

    '계': `계수(癸水) 일간은 이슬이나 빗물, 지하수처럼 은은하고 섬세한 사람입니다.
물방울처럼 작고 여리지만 끈기 있게 바위를 뚫듯, 조용하지만 강한 힘을 가지고 있습니다.
섬세하고 예민한 감수성을 지니고 있어 타인의 감정을 잘 읽고 공감하며, 배려심이 깊고 친절합니다.

지적이고 명석하며 학습 능력이 뛰어나, 복잡한 개념이나 이론을 깊이 이해하고 응용하는 능력이 있습니다.
내성적이고 사색적인 성향으로 내면의 세계가 풍부하며, 철학적이고 정신적인 가치를 중요하게 여깁니다.
관찰력과 통찰력이 뛰어나 사람의 마음이나 상황의 본질을 꿰뚫어보는 능력이 있으며, 직관력이 발달되어 있습니다.

신중하고 계획적이며 충동적이지 않아, 결정을 내리기 전에 충분히 고민하고 준비합니다.
인내심이 강하고 끈기가 있어 어려운 상황에서도 포기하지 않고 묵묵히 자신의 길을 걸어갑니다.
겸손하고 온화한 성격으로 자신을 내세우지 않으며, 조용히 자신의 일을 해나가는 스타일입니다.

하지만 지나치게 내성적이고 소극적이어서 자신의 의견을 표현하거나 주장하는 것을 어려워할 수 있습니다.
우유부단하고 결정을 내리는 데 시간이 오래 걸리며, 기회를 놓치거나 뒤처질 수 있으니 과감함도 필요합니다.
지나치게 섬세하고 예민하여 작은 일에도 상처를 받거나 고민이 많을 수 있으니, 긍정적인 마인드를 유지하는 것이 중요합니다.

대인관계에서는 소수의 사람과 깊이 있는 관계를 맺으며, 피상적인 만남보다는 진정성 있는 우정을 중시합니다.
조용하고 차분한 태도로 사람들에게 안정감을 주며, 신뢰할 수 있는 친구나 조언자 역할을 잘 수행합니다.
감정이 풍부하고 공감 능력이 뛰어나 상담이나 치유 분야에서 능력을 발휘할 수 있으며, 타인의 고민을 잘 들어줍니다.

직업적으로는 연구원, 학자, 작가, 상담사, 심리치료사, 예술가, 철학자, 종교인 등 깊이 있는 사고와 섬세함이 필요한 분야에 적합합니다.
물과 관련된 산업이나 의료, 약학, 화학, 환경 등의 분야에서도 능력을 발휘할 수 있으며, 전문성을 갖춘 직업에서 성공합니다.
이슬이 땅을 적시듯, 계수 일간은 조용하지만 깊이 있게 주변 사람들에게 영향을 주고 도움을 줍니다.

재물운은 꾸준하고 안정적이며, 성실한 노력과 지혜로운 관리를 통해 재산을 축적하는 경향이 있습니다.
애정운에서는 섬세하고 깊은 사랑을 하며, 한 번 사랑하면 진지하고 오래가는 관계를 추구하고 상대방을 헌신적으로 돌봅니다.
전반적으로 계수 일간은 이슬처럼 은은하지만 생명을 주는 소중한 물처럼, 조용히 자신의 역할을 하며 주변을 풍요롭게 합니다.

건강 관리에서는 신장, 방광, 생식기, 귀를 주의해야 하며, 충분한 수분 섭취와 규칙적인 생활, 스트레스 관리가 중요합니다.
계수의 섬세함과 깊이를 잘 활용하면 학문이나 예술 분야에서 큰 성취를 이루며, 많은 사람들에게 지혜와 영감을 줄 수 있습니다.`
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
 * 대운 계산 (한국 전통 명리학 방식 - 절기 기반)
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
  try {
    // lunar-javascript 사용하여 절기 정보 가져오기
    const { Solar } = require('lunar-javascript');
    
    // 시간이 있으면 포함, 없으면 0시로 가정
    const hour = birthHour >= 0 ? birthHour : 0;
    const solar = Solar.fromYmdHms(birthYear, birthMonth, birthDay, hour, 0, 0);
    const lunar = solar.getLunar();
    const eightChar = lunar.getEightChar();
    
    // 1. 대운 방향 결정 (순행/역행)
    const yearStemYinYang = YIN_YANG[saju.yearStem as keyof typeof YIN_YANG];
    const isMale = gender === 'male';
    const isForward = (isMale && yearStemYinYang === '양') || (!isMale && yearStemYinYang === '음');
    const direction = isForward ? '순행(順行)' : '역행(逆行)';
    
    // 2. 한국식 대운수 계산 (절기 기준)
    // 양남음녀(陽男陰女): 순행 - 생일부터 다음 절기까지
    // 음남양녀(陰男陽女): 역행 - 생일부터 이전 절기까지
    let startAge = 1; // 기본값
    
    try {
      const birthDate = new Date(birthYear, birthMonth - 1, birthDay, hour, 0, 0);
      const birthTime = birthDate.getTime();
      
      let targetJieQi = null;
      
      if (isForward) {
        // 순행: 다음 '절(節)' 기준
        const jieQiTable = lunar.getJieQiTable();
        
        // 절(節)만 필터링
        const jieOnly = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
        
        const jieQiEntries = Object.entries(jieQiTable)
          .filter(([name]) => jieOnly.includes(name))
          .map(([name, solar]) => ({
            name,
            solar,
            time: new Date(
              solar.getYear(),
              solar.getMonth() - 1,
              solar.getDay(),
              solar.getHour(),
              solar.getMinute(),
              solar.getSecond()
            ).getTime()
          }))
          .sort((a, b) => a.time - b.time);
        
        // 생일 이후의 가장 가까운 절(節) 찾기
        for (let i = 0; i < jieQiEntries.length; i++) {
          if (jieQiEntries[i].time > birthTime) {
            targetJieQi = {
              getName: () => jieQiEntries[i].name,
              getSolar: () => jieQiEntries[i].solar
            };
            break;
          }
        }
      } else {
        // 역행: 이전 '절(節)' 기준
        // 24절기 중 '절'만 사용 (입춘, 경칩, 청명, 입하, 망종, 소서, 입추, 백로, 한로, 입동, 대설, 소한)
        const jieQiTable = lunar.getJieQiTable();
        
        // 절(節)만 필터링 (중기 제외)
        const jieOnly = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
        
        const jieQiEntries = Object.entries(jieQiTable)
          .filter(([name]) => jieOnly.includes(name))  // 절만 선택
          .map(([name, solar]) => ({
            name,
            solar,
            date: new Date(
              solar.getYear(),
              solar.getMonth() - 1,
              solar.getDay(),
              solar.getHour(),
              solar.getMinute(),
              solar.getSecond()
            ),
            time: new Date(
              solar.getYear(),
              solar.getMonth() - 1,
              solar.getDay(),
              solar.getHour(),
              solar.getMinute(),
              solar.getSecond()
            ).getTime()
          }))
          .sort((a, b) => a.time - b.time);
        
        // 생일 이전의 가장 가까운 절(節) 찾기
        for (let i = jieQiEntries.length - 1; i >= 0; i--) {
          if (jieQiEntries[i].time < birthTime) {
            targetJieQi = {
              getName: () => jieQiEntries[i].name,
              getSolar: () => jieQiEntries[i].solar
            };
            break;
          }
        }
      }
      
      if (targetJieQi) {
        const jieQiSolar = targetJieQi.getSolar();
        const jieQiDate = new Date(
          jieQiSolar.getYear(),
          jieQiSolar.getMonth() - 1,
          jieQiSolar.getDay(),
          jieQiSolar.getHour(),
          jieQiSolar.getMinute(),
          jieQiSolar.getSecond()
        );
        const jieQiTime = jieQiDate.getTime();
        
        // 절기와 생일 사이의 일수 계산
        const timeDiff = Math.abs(birthTime - jieQiTime);
        // 전통 명리학 방식: 반나절(12시간) 이상 지나면 하루로 계산
        // 예: 7.5일 (7일 12시간) → 8일로 계산
        //     7.4일 (7일 9.6시간) → 7일로 계산
        const exactDays = timeDiff / (1000 * 60 * 60 * 24);
        const daysDiff = Math.round(exactDays);
        
        // 디버깅용 로그
        console.log(`[Daeun] 절기-생일 차이: ${exactDays.toFixed(3)}일 → ${daysDiff}일 (반나절 기준), 출생시: ${hour}시`);
        
        // 한국 전통 명리학 방식: 일수 ÷ 3
        // 3일 = 1년
        const quotient = Math.floor(daysDiff / 3);
        const remainder = daysDiff % 3;
        
        if (remainder === 0) {
          startAge = quotient;
        } else if (remainder === 1) {
          startAge = quotient; // 버림
        } else if (remainder === 2) {
          startAge = quotient + 1; // 올림
        }
        
        // 최소 1세, 최대 10세
        startAge = Math.max(1, Math.min(10, startAge));
      }
    } catch (jieQiError) {
      console.error('[calculateDaeun] JieQi calculation error:', jieQiError);
      // 절기 계산 실패 시 기본값 1세 사용
      startAge = 1;
    }
    
    // 3. 대운 기둥 생성
    const monthPillar = saju.month; // 예: "己卯" (한자)
    
    // 한자를 한글로 변환
    const monthStemHangul = STEM_HANJA_TO_HANGUL[monthPillar[0]] || monthPillar[0];
    const monthBranchHangul = BRANCH_HANJA_TO_HANGUL[monthPillar[1]] || monthPillar[1];
    const monthPillarHangul = monthStemHangul + monthBranchHangul;
    
    const monthPillarIndex = SIXTY_JIAZI.indexOf(monthPillarHangul);
    
    if (monthPillarIndex === -1) {
      return { startAge, direction, pillars: [] };
    }
    
    const pillars: DaeunPillar[] = [];
    for (let i = 0; i < 8; i++) {
      let pillarIndex: number;
      if (isForward) {
        pillarIndex = (monthPillarIndex + i + 1) % 60;
      } else {
        pillarIndex = (monthPillarIndex - i - 1 + 60) % 60;
      }
      
      const pillarHangul = SIXTY_JIAZI[pillarIndex];
      const stemHangul = pillarHangul[0];
      const branchHangul = pillarHangul[1];
      
      const stem = STEM_HANGUL_TO_HANJA[stemHangul] || stemHangul;
      const branch = BRANCH_HANGUL_TO_HANJA[branchHangul] || branchHangul;
      const pillar = stem + branch;
      
      const age = startAge + i * 10;
      
      pillars.push({ age, stem, branch, pillar });
    }
    
    return { startAge, direction, pillars };
  } catch (error) {
    console.error('[calculateDaeun] Error:', error);
    
    // Fallback: 기존 로직 사용
    const yearStemYinYang = YIN_YANG[saju.yearStem as keyof typeof YIN_YANG];
    const isMale = gender === 'male';
    const isForward = (isMale && yearStemYinYang === '양') || (!isMale && yearStemYinYang === '음');
    const direction = isForward ? '순행(順行)' : '역행(逆行)';
    
    const previousTerm = getPreviousSolarTerm(birthYear, birthMonth, birthDay, birthHour);
    let startAge = 3;
    if (previousTerm) {
      const birthDate = new Date(birthYear, birthMonth - 1, birthDay, birthHour, 0, 0);
      const daysDiff = getDaysBetween(previousTerm.date, birthDate);
      startAge = Math.round(daysDiff / 3);
      startAge = Math.max(1, Math.min(10, startAge));
    }
    
    const monthPillar = saju.month;
    const monthStemHangul = STEM_HANJA_TO_HANGUL[monthPillar[0]] || monthPillar[0];
    const monthBranchHangul = BRANCH_HANJA_TO_HANGUL[monthPillar[1]] || monthPillar[1];
    const monthPillarHangul = monthStemHangul + monthBranchHangul;
    const monthPillarIndex = SIXTY_JIAZI.indexOf(monthPillarHangul);
    
    if (monthPillarIndex === -1) {
      return { startAge, direction, pillars: [] };
    }
    
    const pillars: DaeunPillar[] = [];
    for (let i = 0; i < 8; i++) {
      let pillarIndex: number;
      if (isForward) {
        pillarIndex = (monthPillarIndex + i + 1) % 60;
      } else {
        pillarIndex = (monthPillarIndex - i - 1 + 60) % 60;
      }
      
      const pillarHangul = SIXTY_JIAZI[pillarIndex];
      const stemHangul = pillarHangul[0];
      const branchHangul = pillarHangul[1];
      
      const stem = STEM_HANGUL_TO_HANJA[stemHangul] || stemHangul;
      const branch = BRANCH_HANGUL_TO_HANJA[branchHangul] || branchHangul;
      const pillar = stem + branch;
      
      const age = startAge + i * 10;
      
      pillars.push({ age, stem, branch, pillar });
    }
    
    return { startAge, direction, pillars };
  }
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
  
  // 대운 계산 (성별과 출생년월일이 제공된 경우)
  // birthHour가 -1(시간 모름)이어도 대운 계산 가능
  if (gender && birthYear && birthMonth && birthDay) {
    const effectiveHour = birthHour !== undefined && birthHour >= 0 ? birthHour : 0;
    analysis.daeun = calculateDaeun(saju, gender, birthYear, birthMonth, birthDay, effectiveHour);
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
