/**
 * 대운 상세 풀이 모듈
 * 제11장: 대운
 */

import { DaeunPillar } from './analyzer';
import { SajuData } from './calculator';

/**
 * 대운 상세 풀이
 */
export interface DaeunDetail {
  age: number;
  ageRange: string;              // 예: "1세~10세"
  pillar: string;                // 대운 기둥
  stem: string;                  // 천간
  branch: string;                // 지지
  element: string;               // 주요 오행
  
  // 상세 분석
  overview: string;              // 전체 운세 개요
  fortune: string;               // 운세 흐름
  opportunities: string[];       // 기회
  challenges: string[];          // 도전과제
  recommendations: string[];     // 조언
  
  // 세부 운
  wealth: string;                // 재물운
  love: string;                  // 애정운
  career: string;                // 직업운
  health: string;                // 건강운
  
  keyWords: string[];            // 키워드
}

/**
 * 대운 풀이 생성
 */
export function generateDaeunDetails(
  daeunPillars: DaeunPillar[],
  saju: SajuData
): DaeunDetail[] {
  return daeunPillars.map((pillar, index) => {
    const ageRange = `${pillar.age}세~${pillar.age + 9}세`;
    const element = getElementFromPillar(pillar.pillar);
    
    return {
      age: pillar.age,
      ageRange,
      pillar: pillar.pillar,
      stem: pillar.stem,
      branch: pillar.branch,
      element,
      
      overview: generateOverview(pillar, index),
      fortune: generateFortune(pillar, element),
      opportunities: generateOpportunities(element),
      challenges: generateChallenges(element),
      recommendations: generateRecommendations(pillar, element),
      
      wealth: generateWealthFortune(element),
      love: generateLoveFortune(element),
      career: generateCareerFortune(element),
      health: generateHealthFortune(element),
      
      keyWords: generateKeyWords(element)
    };
  });
}

/**
 * 대운 개요 생성
 */
function generateOverview(pillar: DaeunPillar, index: number): string {
  const lifeStage = getLifeStage(pillar.age);
  const overviews: { [key: string]: string } = {
    '초년기': `${pillar.age}세부터 ${pillar.age + 9}세까지의 초년기 대운입니다. 기초를 다지고 성장하는 시기로, 학습과 자기 계발에 집중하면 좋습니다.`,
    '청년기': `${pillar.age}세부터 ${pillar.age + 9}세까지의 청년기 대운입니다. 본격적으로 사회에 진출하고 자신의 길을 개척하는 시기입니다.`,
    '중년기': `${pillar.age}세부터 ${pillar.age + 9}세까지의 중년기 대운입니다. 경험과 노하우를 바탕으로 안정을 추구하고 성과를 내는 시기입니다.`,
    '말년기': `${pillar.age}세부터 ${pillar.age + 9}세까지의 말년기 대운입니다. 축적된 경험을 나누고 여유로운 삶을 즐기는 시기입니다.`
  };
  
  return overviews[lifeStage] || `${pillar.age}세부터 ${pillar.age + 9}세까지의 대운 기간입니다.`;
}

/**
 * 운세 흐름 생성
 */
function generateFortune(pillar: DaeunPillar, element: string): string {
  const fortunes: { [key: string]: string } = {
    '목': '성장과 확장의 운이 강한 시기입니다. 새로운 관계를 맺고 인맥을 넓힐 좋은 기회입니다. 창의적인 아이디어가 떠오르고 새로운 분야에 도전하기 좋습니다.',
    '화': '열정과 명예의 운이 강한 시기입니다. 사회적 활동이 활발해지고 주목받을 수 있습니다. 표현력이 뛰어나고 리더십을 발휘할 기회가 많습니다.',
    '토': '안정과 축적의 운이 강한 시기입니다. 재산을 모으고 기반을 다지기 좋은 때입니다. 신뢰를 쌓고 중재 역할을 하며 인정받을 수 있습니다.',
    '금': '결단과 정리의 운이 강한 시기입니다. 과감한 결정을 내리고 불필요한 것을 정리할 때입니다. 정의롭고 원칙적인 행동이 인정받습니다.',
    '수': '지혜와 변화의 운이 강한 시기입니다. 학습과 연구에 좋은 시기이며, 새로운 환경에 적응하는 능력이 뛰어납니다. 유연한 사고로 문제를 해결할 수 있습니다.'
  };
  
  return fortunes[element] || '다양한 경험을 통해 성장하는 시기입니다.';
}

/**
 * 기회 생성
 */
function generateOpportunities(element: string): string[] {
  const opportunities: { [key: string]: string[] } = {
    '목': [
      '새로운 인맥과 관계 형성',
      '창의적인 프로젝트 시작',
      '교육이나 상담 분야에서의 성공',
      '해외 진출이나 확장의 기회'
    ],
    '화': [
      '대중 앞에서 인정받을 기회',
      '예술이나 미디어 분야에서의 성공',
      '리더십을 발휘할 기회',
      '명예와 지위 상승의 기회'
    ],
    '토': [
      '부동산이나 재물 축적의 기회',
      '안정적인 기반 구축',
      '중재자나 관리자로서의 성공',
      '신뢰를 바탕으로 한 사업 기회'
    ],
    '금': [
      '법률이나 금융 분야에서의 성공',
      '큰 결단과 변화의 기회',
      '리더십과 권위를 인정받을 기회',
      '정리와 정돈을 통한 효율성 증대'
    ],
    '수': [
      '학습과 연구를 통한 성장',
      'IT나 기술 분야에서의 성공',
      '새로운 환경으로의 이동 기회',
      '지혜를 바탕으로 한 문제 해결'
    ]
  };
  
  return opportunities[element] || ['다양한 분야에서의 성장 기회'];
}

/**
 * 도전과제 생성
 */
function generateChallenges(element: string): string[] {
  const challenges: { [key: string]: string[] } = {
    '목': [
      '과도한 확장으로 인한 산만함 주의',
      '인간관계에서의 갈등 관리',
      '이상과 현실의 균형 유지',
      '완벽주의 성향 조절'
    ],
    '화': [
      '과도한 열정으로 인한 번아웃 주의',
      '감정 조절과 스트레스 관리',
      '겉치레보다 실속 추구',
      '체력 관리와 휴식'
    ],
    '토': [
      '변화에 대한 두려움 극복',
      '과도한 안정 추구로 인한 기회 상실',
      '고집과 완고함 조절',
      '새로운 것에 대한 개방성'
    ],
    '금': [
      '지나친 원칙주의 조절',
      '융통성과 유연성 개발',
      '타인에 대한 배려와 이해',
      '감정 표현의 어려움 극복'
    ],
    '수': [
      '우유부단함과 결단력 부족',
      '과도한 변화로 인한 불안정',
      '현실감각 유지',
      '깊이 있는 인간관계 형성'
    ]
  };
  
  return challenges[element] || ['균형잡힌 생활 유지'];
}

/**
 * 조언 생성
 */
function generateRecommendations(pillar: DaeunPillar, element: string): string[] {
  const recommendations: { [key: string]: string[] } = {
    '목': [
      '인간관계를 소중히 하고 네트워크를 확장하세요',
      '창의성을 발휘할 수 있는 활동을 찾으세요',
      '학습과 자기 계발에 투자하세요',
      '새로운 도전을 두려워하지 마세요'
    ],
    '화': [
      '열정을 가지되 번아웃을 조심하세요',
      '자신을 표현하고 드러낼 기회를 찾으세요',
      '충분한 휴식과 재충전 시간을 가지세요',
      '건강 관리, 특히 심장과 혈압에 주의하세요'
    ],
    '토': [
      '안정적인 기반을 다지되 변화도 수용하세요',
      '재테크와 저축에 관심을 가지세요',
      '신뢰를 쌓고 약속을 지키세요',
      '소화기 건강에 신경 쓰세요'
    ],
    '금': [
      '원칙을 지키되 융통성도 발휘하세요',
      '결단력을 가지고 과감하게 행동하세요',
      '타인의 의견도 경청하세요',
      '호흡기 건강에 주의하세요'
    ],
    '수': [
      '지혜롭게 판단하되 결정은 신속히 하세요',
      '학습과 연구에 시간을 투자하세요',
      '유연하게 적응하되 중심은 잃지 마세요',
      '신장과 방광 건강에 신경 쓰세요'
    ]
  };
  
  return recommendations[element] || ['균형잡힌 생활을 하세요'];
}

/**
 * 재물운 생성
 */
function generateWealthFortune(element: string): string {
  const wealth: { [key: string]: string } = {
    '목': '인맥을 통한 재물운이 좋습니다. 협업이나 파트너십을 통해 수입이 증가할 수 있습니다.',
    '화': '명예를 통한 재물운이 좋습니다. 인지도가 높아지면서 수입도 늘어날 수 있습니다.',
    '토': '안정적인 재물운이 좋습니다. 꾸준한 저축과 투자로 재산을 모을 수 있습니다.',
    '금': '결단을 통한 재물운이 좋습니다. 과감한 투자나 사업 결정이 수익을 가져올 수 있습니다.',
    '수': '지혜를 통한 재물운이 좋습니다. 정보와 지식을 활용한 투자가 유리합니다.'
  };
  
  return wealth[element] || '재물운이 평온합니다.';
}

/**
 * 애정운 생성
 */
function generateLoveFortune(element: string): string {
  const love: { [key: string]: string } = {
    '목': '새로운 인연을 만날 기회가 많습니다. 자연스럽고 편안한 관계가 시작될 수 있습니다.',
    '화': '열정적인 사랑을 경험할 수 있습니다. 로맨틱한 만남과 이벤트가 많은 시기입니다.',
    '토': '안정적이고 현실적인 관계를 맺을 수 있습니다. 결혼이나 정착을 고려할 시기입니다.',
    '금': '진지하고 깊이 있는 관계를 추구합니다. 명확한 관계 정립이 필요한 시기입니다.',
    '수': '지적이고 감성적인 교류가 중요합니다. 마음이 통하는 사람을 만날 수 있습니다.'
  };
  
  return love[element] || '애정운이 평온합니다.';
}

/**
 * 직업운 생성
 */
function generateCareerFortune(element: string): string {
  const career: { [key: string]: string } = {
    '목': '교육, 상담, 출판 등 사람과 관련된 일에서 성공할 수 있습니다. 창의성을 발휘할 기회가 많습니다.',
    '화': '미디어, 예술, 마케팅 등 표현력을 요하는 일에서 두각을 나타낼 수 있습니다.',
    '토': '부동산, 금융, 관리 등 안정성을 요하는 일에서 능력을 발휘할 수 있습니다.',
    '금': '법률, 회계, 기계 등 전문성을 요하는 일에서 성공할 수 있습니다.',
    '수': 'IT, 연구, 컨설팅 등 지식을 요하는 일에서 능력을 발휘할 수 있습니다.'
  };
  
  return career[element] || '직업운이 평온합니다.';
}

/**
 * 건강운 생성
 */
function generateHealthFortune(element: string): string {
  const health: { [key: string]: string } = {
    '목': '간과 담, 근육 건강에 신경 쓰세요. 스트레스 관리가 중요합니다.',
    '화': '심장과 혈압, 눈 건강에 주의하세요. 충분한 휴식이 필요합니다.',
    '토': '소화기와 비장 건강에 신경 쓰세요. 규칙적인 식사가 중요합니다.',
    '금': '폐와 대장, 피부 건강에 주의하세요. 호흡기 질환을 조심하세요.',
    '수': '신장과 방광 건강에 신경 쓰세요. 충분한 수분 섭취가 필요합니다.'
  };
  
  return health[element] || '건강 관리에 신경 쓰세요.';
}

/**
 * 키워드 생성
 */
function generateKeyWords(element: string): string[] {
  const keywords: { [key: string]: string[] } = {
    '목': ['성장', '확장', '인맥', '창의성', '도전'],
    '화': ['열정', '명예', '사교', '표현', '리더십'],
    '토': ['안정', '축적', '신뢰', '현실', '중재'],
    '금': ['결단', '정리', '원칙', '정의', '권위'],
    '수': ['지혜', '학습', '유연', '적응', '변화']
  };
  
  return keywords[element] || ['균형', '조화'];
}

/**
 * 헬퍼 함수들
 */
function getElementFromPillar(pillar: string): string {
  const firstChar = pillar[0];
  const elementMap: { [key: string]: string } = {
    '갑': '목', '을': '목',
    '병': '화', '정': '화',
    '무': '토', '기': '토',
    '경': '금', '신': '금',
    '임': '수', '계': '수'
  };
  return elementMap[firstChar] || '목';
}

function getLifeStage(age: number): string {
  if (age < 30) return '초년기';
  if (age < 50) return '청년기';
  if (age < 70) return '중년기';
  return '말년기';
}
