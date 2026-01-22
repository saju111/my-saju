/**
 * 일주(日柱) 상세 분석 모듈
 * 제2장: 일주와 오행 분석
 */

export interface DayMasterCharacter {
  overview: string;              // 나는 어떤 사람일까?
  strengths: string[];           // 장점
  weaknesses: string[];          // 단점
}

export interface DayMasterLifestyle {
  livingStyle: string;           // 생활 양식
  behaviorPattern: string;       // 행동 성향
  innateTemperament: string;    // 타고난 기질과 성품
  relationshipStyle: string;     // 나의 대인성향
}

export interface DayMasterAnalysis {
  character: DayMasterCharacter;
  lifestyle: DayMasterLifestyle;
}

/**
 * 60갑자 일주별 상세 분석 데이터
 */
export const DAY_MASTER_DATA: { [key: string]: DayMasterAnalysis } = {
  '갑자': {
    character: {
      overview: '물 속의 큰 나무처럼 유연하면서도 강한 성격입니다. 지혜롭고 창의적이며, 새로운 것을 추구하는 개척자적 성향이 강합니다.',
      strengths: [
        '창의적이고 혁신적인 아이디어가 풍부함',
        '뛰어난 지혜와 통찰력을 지님',
        '변화에 빠르게 적응하는 능력',
        '리더십과 추진력이 강함'
      ],
      weaknesses: [
        '때로는 지나치게 이상적이어서 현실성이 부족할 수 있음',
        '고집이 세고 자기 주장이 강할 수 있음',
        '감정 기복이 있을 수 있음',
        '인내심이 부족하여 쉽게 포기할 수 있음'
      ]
    },
    lifestyle: {
      livingStyle: '자유로운 환경을 선호하며, 규칙적이기보다는 창의적인 생활을 추구합니다. 새로운 것에 도전하는 것을 즐기며, 변화를 두려워하지 않습니다.',
      behaviorPattern: '적극적이고 주도적으로 행동하며, 새로운 프로젝트나 아이디어에 빠르게 뛰어듭니다. 결정을 빠르게 내리고 실행에 옮기는 편입니다.',
      innateTemperament: '타고난 리더십과 개척 정신을 지녔으며, 정의감이 강하고 곧은 성품을 가졌습니다. 지적 호기심이 많고 배우는 것을 즐깁니다.',
      relationshipStyle: '사교적이고 개방적이나, 때로는 자기 주장이 강해 보일 수 있습니다. 진실되고 정직한 관계를 중요시하며, 깊이 있는 대화를 선호합니다.'
    }
  },
  '갑인': {
    character: {
      overview: '큰 나무가 산에 뿌리내린 형상으로, 강인하고 굳건한 성격입니다. 정의감이 강하고 리더십이 뛰어나며, 책임감이 강합니다.',
      strengths: [
        '강한 추진력과 실행력을 지님',
        '리더십이 뛰어나고 책임감이 강함',
        '정의감이 투철하고 원칙을 중시함',
        '인내심이 강하고 끈기가 있음'
      ],
      weaknesses: [
        '고집이 세고 융통성이 부족할 수 있음',
        '때로는 지나치게 완벽주의적일 수 있음',
        '감정 표현이 서투를 수 있음',
        '스트레스를 받으면 폭발할 수 있음'
      ]
    },
    lifestyle: {
      livingStyle: '규칙적이고 계획적인 생활을 선호하며, 안정적인 환경을 추구합니다. 목표 지향적이고 체계적인 삶을 살아갑니다.',
      behaviorPattern: '신중하고 계획적으로 행동하며, 한 번 시작한 일은 끝까지 해내는 끈기가 있습니다. 원칙과 규칙을 중시합니다.',
      innateTemperament: '성실하고 책임감이 강하며, 정의롭고 공정한 성품을 지녔습니다. 타인을 돕는 것을 좋아하고 리더 역할을 잘 수행합니다.',
      relationshipStyle: '진지하고 깊이 있는 관계를 추구하며, 신뢰를 매우 중요시합니다. 말보다는 행동으로 보여주는 편이며, 가까운 사람들에게 헌신적입니다.'
    }
  },
  // 더 많은 일주 데이터 추가 가능
};

/**
 * 일주 분석 함수
 */
export function analyzeDayMaster(dayPillar: string): DayMasterAnalysis {
  return DAY_MASTER_DATA[dayPillar] || {
    character: {
      overview: '일주 분석 데이터를 준비 중입니다.',
      strengths: ['분석 데이터 준비 중'],
      weaknesses: ['분석 데이터 준비 중']
    },
    lifestyle: {
      livingStyle: '분석 데이터 준비 중입니다.',
      behaviorPattern: '분석 데이터 준비 중입니다.',
      innateTemperament: '분석 데이터 준비 중입니다.',
      relationshipStyle: '분석 데이터 준비 중입니다.'
    }
  };
}

/**
 * 오행 상세 분석
 */
export interface ElementDetailedAnalysis {
  element: string;
  count: number;
  percentage: number;
  strength: '매우 강함' | '강함' | '보통' | '약함' | '매우 약함';
  meaning: string;
  influence: string;
}

export function analyzeElementsDetailed(elements: { [key: string]: number }): ElementDetailedAnalysis[] {
  const total = Object.values(elements).reduce((a, b) => a + b, 0);
  const elementMeanings: { [key: string]: string } = {
    '목': '성장, 확장, 인간관계, 창의성을 상징합니다.',
    '화': '열정, 명예, 사회성, 표현력을 상징합니다.',
    '토': '안정, 신뢰, 포용력, 중재력을 상징합니다.',
    '금': '결단력, 정의감, 재물, 권위를 상징합니다.',
    '수': '지혜, 유연성, 학습력, 적응력을 상징합니다.'
  };

  const elementInfluences: { [key: string]: string } = {
    '목': '인간관계가 풍부하고 창의적인 아이디어가 많습니다. 성장 지향적이며 확장성이 있습니다.',
    '화': '사교적이고 열정적이며 표현력이 뛰어납니다. 명예와 인정을 중요시합니다.',
    '토': '안정적이고 신뢰감을 주며 중재 역할을 잘합니다. 포용력이 있고 현실적입니다.',
    '금': '결단력이 있고 정의로우며 재물운이 있습니다. 원칙과 규율을 중시합니다.',
    '수': '지혜롭고 유연하며 학습 능력이 뛰어납니다. 변화에 잘 적응합니다.'
  };

  return Object.entries(elements).map(([element, count]) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    let strength: '매우 강함' | '강함' | '보통' | '약함' | '매우 약함';
    
    if (percentage >= 40) strength = '매우 강함';
    else if (percentage >= 30) strength = '강함';
    else if (percentage >= 15) strength = '보통';
    else if (percentage > 0) strength = '약함';
    else strength = '매우 약함';

    return {
      element,
      count,
      percentage,
      strength,
      meaning: elementMeanings[element] || '',
      influence: elementInfluences[element] || ''
    };
  });
}

/**
 * 신강/신약 분석
 */
export interface BodyStrength {
  type: '신강' | '신약' | '중화';
  level: number; // 0-100
  description: string;
  advantages: string[];
  disadvantages: string[];
  recommendations: string[];
}

export function analyzeBodyStrength(
  dayStem: string,
  elements: { [key: string]: number },
  seasonBranch: string
): BodyStrength {
  // 일간의 오행
  const dayElement = getDayStemElement(dayStem);
  
  // 일간을 돕는 오행 (비겁, 인성)
  const helpingElements = getHelpingElements(dayElement);
  
  // 일간을 돕는 오행의 개수
  const helpCount = helpingElements.reduce((sum, elem) => sum + (elements[elem] || 0), 0);
  
  // 일간을 억제하는 오행의 개수
  const total = Object.values(elements).reduce((a, b) => a + b, 0);
  const suppressCount = total - helpCount;
  
  // 신강/신약 판단
  const strengthRatio = helpCount / total;
  
  let type: '신강' | '신약' | '중화';
  let level: number;
  let description: string;
  let advantages: string[];
  let disadvantages: string[];
  let recommendations: string[];
  
  if (strengthRatio >= 0.4) {
    type = '신강';
    level = Math.min(100, strengthRatio * 150);
    description = '일간이 강한 사주입니다. 자기 주도적이고 추진력이 강하며, 독립적인 성향이 있습니다.';
    advantages = [
      '강한 추진력과 실행력',
      '독립적이고 자기 주도적',
      '어려움을 극복하는 힘이 강함',
      '리더십이 뛰어남'
    ];
    disadvantages = [
      '고집이 세고 융통성이 부족할 수 있음',
      '타인의 의견을 수용하기 어려울 수 있음',
      '과도한 자신감으로 실수할 수 있음'
    ];
    recommendations = [
      '재성(재물)이나 식상(표현력)을 활용하는 활동 추천',
      '타인과의 협력과 소통을 중시하세요',
      '겸손함과 융통성을 기르세요'
    ];
  } else if (strengthRatio <= 0.25) {
    type = '신약';
    level = Math.max(0, strengthRatio * 200);
    description = '일간이 약한 사주입니다. 섬세하고 감수성이 풍부하며, 협력을 중시하는 성향이 있습니다.';
    advantages = [
      '섬세하고 감수성이 풍부함',
      '타인과의 협력을 잘함',
      '유연하고 적응력이 좋음',
      '겸손하고 배려심이 있음'
    ];
    disadvantages = [
      '우유부단하거나 결단력이 부족할 수 있음',
      '자신감이 부족할 수 있음',
      '스트레스에 약할 수 있음'
    ];
    recommendations = [
      '비겁(동료)이나 인성(학습)을 강화하는 활동 추천',
      '자신감을 키우고 주도적으로 행동하세요',
      '건강 관리와 휴식이 중요합니다'
    ];
  } else {
    type = '중화';
    level = 50 + (strengthRatio - 0.325) * 100;
    description = '일간이 적절히 균형잡힌 사주입니다. 조화롭고 안정적이며, 균형감각이 뛰어납니다.';
    advantages = [
      '균형잡힌 판단력',
      '안정적이고 조화로움',
      '적응력과 융통성이 좋음',
      '다양한 분야에서 능력 발휘'
    ];
    disadvantages = [
      '특정 분야에서 두각을 나타내기 어려울 수 있음',
      '때로는 우유부단해 보일 수 있음'
    ];
    recommendations = [
      '자신의 강점을 찾아 특화하세요',
      '균형을 유지하되 목표를 명확히 하세요',
      '다양한 경험을 통해 역량을 넓히세요'
    ];
  }
  
  return {
    type,
    level,
    description,
    advantages,
    disadvantages,
    recommendations
  };
}

// 헬퍼 함수들
function getDayStemElement(dayStem: string): string {
  const elementMap: { [key: string]: string } = {
    '갑': '목', '을': '목',
    '병': '화', '정': '화',
    '무': '토', '기': '토',
    '경': '금', '신': '금',
    '임': '수', '계': '수'
  };
  return elementMap[dayStem] || '목';
}

function getHelpingElements(element: string): string[] {
  const helpMap: { [key: string]: string[] } = {
    '목': ['목', '수'], // 비겁, 인성
    '화': ['화', '목'],
    '토': ['토', '화'],
    '금': ['금', '토'],
    '수': ['수', '금']
  };
  return helpMap[element] || [];
}
