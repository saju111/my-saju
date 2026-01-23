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
      overview: '갑인(甲寅) 일주는 큰 나무가 산에 뿌리내린 형상으로, 하늘을 향해 곧게 뻗어나가는 강인하고 굳건한 성격을 지니고 있습니다. 목(木)이 목(木)을 만나 비견(比肩)이 되어 자존심이 강하고 독립적이며, 스스로의 힘으로 성장하고자 하는 강한 의지를 가지고 있습니다. 정의감이 투철하고 리더십이 뛰어나며, 책임감이 강하여 맡은 일을 끝까지 완수하는 성향입니다. 봄의 나무처럼 생명력이 왕성하고 성장 욕구가 강하며, 새로운 것을 개척하고 발전시키는 능력이 탁월합니다. 원칙과 신념이 확고하여 불의를 보면 참지 못하며, 정직하고 진실된 삶을 추구합니다. 내면에 강한 에너지를 품고 있어 어려운 상황에서도 굴하지 않고 도전하는 용기를 가지고 있습니다.',
      strengths: [
        '강한 추진력과 실행력으로 목표를 향해 거침없이 나아가는 능력',
        '타고난 리더십으로 조직을 이끌고 사람들에게 영향력을 행사하는 재능',
        '정의감이 투철하고 원칙을 중시하여 공정하고 올바른 판단을 내림',
        '인내심과 끈기가 강하여 어려운 일도 끝까지 해내는 집념',
        '독립적이고 자립심이 강하여 스스로 문제를 해결하는 능력',
        '책임감이 강하여 맡은 일을 성실히 수행하고 신뢰를 얻음',
        '창의적이고 혁신적인 사고로 새로운 방법을 개척하는 능력',
        '강한 의지력으로 역경을 극복하고 성장하는 힘',
        '성실하고 근면하여 꾸준히 노력하는 자세',
        '정직하고 진실되어 사람들의 존경을 받음'
      ],
      weaknesses: [
        '고집이 세고 자기 주장이 강하여 때로는 융통성이 부족할 수 있음',
        '완벽주의 성향으로 인해 자신과 타인에게 지나친 기대를 할 수 있음',
        '감정 표현이 서투르고 내면의 감정을 잘 드러내지 않아 오해받을 수 있음',
        '스트레스가 쌓이면 폭발적으로 분출되어 주변을 놀라게 할 수 있음',
        '타협을 잘하지 못하고 자신의 방식을 고집하는 경향',
        '변화를 받아들이는 데 시간이 걸리고 새로운 환경 적응이 느릴 수 있음',
        '지나친 독립심으로 도움을 청하지 못하고 혼자 짊어지는 경향',
        '완고함으로 인해 다른 의견을 수용하지 못할 수 있음',
        '일에 몰두하다 주변 사람들을 소홀히 할 수 있음',
        '자존심이 강하여 실수를 인정하기 어려워할 수 있음'
      ]
    },
    lifestyle: {
      livingStyle: '갑인 일주는 규칙적이고 계획적인 생활을 선호하며, 안정적이고 질서 있는 환경을 추구합니다. 아침 일찍 일어나 하루를 시작하는 것을 좋아하고, 목표를 세워 체계적으로 실행하는 것을 즐깁니다. 건강과 자기계발에 관심이 많아 운동이나 독서, 학습 등을 꾸준히 실천합니다. 자연을 사랑하고 산책이나 등산 등 야외 활동을 통해 에너지를 충전합니다. 집안을 정돈하고 깔끔하게 유지하는 것을 중요하게 생각하며, 물건 하나하나에도 의미를 부여합니다. 검소하고 절제된 생활을 하면서도 필요한 것에는 과감히 투자하는 지혜를 가지고 있습니다. 가족과 함께하는 시간을 소중히 여기며, 전통과 예절을 중시합니다. 일과 삶의 균형을 추구하지만 때로는 일에 몰두하여 개인 시간을 희생하기도 합니다.',
      behaviorPattern: '갑인 일주는 신중하고 계획적으로 행동하며, 즉흥적인 결정보다는 깊이 생각한 후 실행에 옮깁니다. 한 번 시작한 일은 반드시 끝까지 완수하는 끈기와 집념을 보이며, 중도에 포기하는 법이 없습니다. 원칙과 규칙을 매우 중시하여 정해진 절차와 방식을 따르려고 노력합니다. 리더로서의 역할을 자연스럽게 수행하며, 앞장서서 솔선수범하는 모습을 보입니다. 문제가 발생하면 논리적이고 체계적으로 분석하여 해결책을 찾아냅니다. 말보다는 행동으로 보여주는 것을 선호하며, 약속은 반드시 지키려고 노력합니다. 타인의 의견을 경청하지만 최종 결정은 스스로 내리는 독립적인 성향을 가지고 있습니다. 감정보다는 이성적으로 판단하려 하며, 공정하고 객관적인 기준을 적용합니다.',
      innateTemperament: '갑인 일주는 타고난 리더십과 강한 의지력을 지니고 있으며, 정의롭고 공정한 성품을 가졌습니다. 성실하고 책임감이 강하여 맡은 일에 최선을 다하며, 타인의 신뢰를 쉽게 얻습니다. 정직하고 진실되어 거짓이나 꾸밈이 없으며, 있는 그대로의 자신을 보여줍니다. 타인을 돕는 것을 보람으로 여기며, 약자를 보호하고 불의에 맞서는 용기를 가지고 있습니다. 지적 호기심이 많고 배움을 즐기며, 끊임없이 성장하고자 하는 욕구가 강합니다. 인내심이 강하고 어려운 상황에서도 희망을 잃지 않는 긍정적인 마음을 지녔습니다. 자존심이 강하고 자신의 가치를 소중히 여기며, 다른 사람에게 인정받기를 원합니다. 전통과 관습을 존중하면서도 새로운 것을 받아들이는 유연함을 가지고 있습니다.',
      relationshipStyle: '갑인 일주는 진지하고 깊이 있는 관계를 추구하며, 피상적인 인간관계보다는 소수의 진실한 친구를 더 중요하게 생각합니다. 신뢰를 매우 중요시하여 한 번 믿음을 주면 변함없이 관계를 유지하려 노력합니다. 말보다는 행동으로 마음을 표현하는 편이며, 실질적인 도움을 주는 것을 관계의 중요한 요소로 생각합니다. 가까운 사람들에게는 헌신적이고 희생적이지만, 감정 표현이 서투러 차갑게 보일 수 있습니다. 솔직하고 직설적인 화법으로 때로는 상대방에게 상처를 줄 수 있으나, 악의 없는 진심에서 나온 말입니다. 리더십을 발휘하여 관계를 주도하는 경향이 있으며, 상대방을 이끌고 도와주고자 합니다. 의리와 충성심이 강하여 친구나 동료를 배신하지 않으며, 어려울 때 함께하는 믿음직한 동반자입니다. 갈등 상황에서는 원칙과 공정함을 우선시하며, 감정보다는 논리로 문제를 해결하려 합니다.'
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
