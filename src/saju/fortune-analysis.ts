/**
 * 운세 분석 모듈
 * 제7-10장: 재물운, 애정운, 직업운, 건강운
 */

import { SajuData } from './calculator';

/**
 * 재물운 분석 (제7장)
 */
export interface WealthFortune {
  overall: string;              // 재물운 총운
  earlyLife: string;           // 초년기 (1-30세)
  midLife: string;             // 중년기 (31-60세)
  lateLife: string;            // 말년기 (61세~)
  strengths: string[];         // 재물을 모으는 강점
  weaknesses: string[];        // 주의할 점
  recommendations: string[];   // 재테크 조언
}

export function analyzeWealth(saju: SajuData, elements: { [key: string]: number }): WealthFortune {
  // 재성(재물) 분석
  const wealthElements = ['토', '금']; // 간단한 예시
  const wealthCount = wealthElements.reduce((sum, elem) => sum + (elements[elem] || 0), 0);
  const total = Object.values(elements).reduce((a, b) => a + b, 0);
  const wealthRatio = wealthCount / total;
  
  let overall: string;
  let strengths: string[];
  let weaknesses: string[];
  let recommendations: string[];
  
  if (wealthRatio >= 0.3) {
    overall = '재물운이 좋은 사주입니다. 돈을 모으는 능력이 있고, 재테크에 관심이 많습니다. 다양한 수입원을 만들 수 있는 능력이 있습니다.';
    strengths = [
      '돈 관리 능력이 뛰어남',
      '투자 감각이 있음',
      '재테크에 관심이 많음',
      '수입원을 다각화할 수 있음'
    ];
    weaknesses = [
      '돈에 대한 집착이 강할 수 있음',
      '과도한 투자로 손실 위험',
      '인간관계에서 돈을 우선시할 수 있음'
    ];
    recommendations = [
      '안정적인 저축과 투자 병행',
      '분산 투자로 리스크 관리',
      '전문가 상담을 통한 재테크',
      '장기적 관점의 투자 전략'
    ];
  } else if (wealthRatio >= 0.15) {
    overall = '재물운이 평범한 사주입니다. 꾸준한 노력으로 재산을 모을 수 있으며, 안정적인 수입이 예상됩니다.';
    strengths = [
      '꾸준한 저축 능력',
      '안정적인 수입 관리',
      '현실적인 재무 계획',
      '리스크를 피하는 신중함'
    ];
    weaknesses = [
      '큰 부를 이루기 어려울 수 있음',
      '투자에 소극적일 수 있음',
      '기회를 놓칠 수 있음'
    ];
    recommendations = [
      '정기적인 저축 습관 유지',
      '안전한 투자부터 시작',
      '금융 지식 학습',
      '부업이나 추가 수입원 고려'
    ];
  } else {
    overall = '재물운이 약한 사주입니다. 돈보다는 다른 가치를 중시하는 경향이 있습니다. 꾸준한 노력과 계획이 필요합니다.';
    strengths = [
      '물질보다 정신적 가치 중시',
      '검소하고 절약하는 습관',
      '돈에 대한 집착이 적음',
      '인간관계를 돈보다 우선'
    ];
    weaknesses = [
      '재테크에 관심이 적음',
      '돈 관리가 서툴 수 있음',
      '충동적 소비 가능성',
      '노후 대비가 부족할 수 있음'
    ];
    recommendations = [
      '재테크 교육과 학습 필요',
      '자동 저축 시스템 구축',
      '소비 습관 개선',
      '재무 상담사 도움 받기'
    ];
  }
  
  return {
    overall,
    earlyLife: '초년기에는 학업과 자기 계발에 투자하는 시기입니다. 재물운은 아직 형성 중이므로 기초를 탄탄히 다지세요.',
    midLife: '중년기에는 본격적으로 재산을 모으는 시기입니다. 경험과 노하우를 바탕으로 안정적인 재물운을 만들어가세요.',
    lateLife: '말년기에는 축적된 재산을 관리하고 즐기는 시기입니다. 안정적인 노후 생활을 위한 계획이 중요합니다.',
    strengths,
    weaknesses,
    recommendations
  };
}

/**
 * 애정운 분석 (제8장)
 */
export interface LoveFortune {
  // 1. 애정운
  charm: string;               // 이성이 느끼는 나의 매력
  loveStyle: string;          // 나의 연애 성향
  avoid: string[];            // 이런 사람은 피하세요
  soulmate: string;           // 내 운명의 짝은?
  loveTrend: string;          // 내 애정운은 어떻게 흘러갈까?
  luckyItems: string[];       // 애정운 UP 행운의 아이템
  luckyPlaces: string[];      // 애정운이 높아지는 장소
  
  // 2. 결혼운
  marriageOrNot: string;      // 결혼 비혼?
  marriageMeaning: string;    // 내게 결혼은 어떤 의미일까?
  idealPartner: string;       // 어떤 사람과 결혼해야 행복할까?
  marriageEffort: string[];   // 행복한 결혼 생활을 위해 필요한 노력
  childrenFortune: string;    // 나의 자녀운은?
}

export function analyzeLove(saju: SajuData, gender: string): LoveFortune {
  const isMale = gender === 'male';
  
  return {
    charm: isMale 
      ? '책임감 있고 진실된 모습이 매력적입니다. 안정감을 주는 당신의 성실함이 이성에게 호감을 줍니다.'
      : '섬세하고 배려심 깊은 모습이 매력적입니다. 따뜻한 마음씨와 품위 있는 행동이 이성에게 호감을 줍니다.',
    
    loveStyle: '진지하고 신중한 연애를 선호합니다. 한 번 마음을 주면 깊고 오래가는 관계를 만들어갑니다.',
    
    avoid: [
      '감정 기복이 심한 사람',
      '거짓말을 자주 하는 사람',
      '책임감이 없는 사람',
      '당신을 존중하지 않는 사람'
    ],
    
    soulmate: '서로를 존중하고 신뢰할 수 있는 사람, 가치관이 비슷하고 함께 성장할 수 있는 파트너가 운명의 짝입니다.',
    
    loveTrend: '초반에는 신중하고 조심스럽게 시작하지만, 점차 깊고 안정적인 관계로 발전합니다. 중년 이후 더욱 원숙한 애정 관계를 맺게 됩니다.',
    
    luckyItems: ['커플링', '향수', '꽃', '사진'],
    luckyPlaces: ['카페', '공원', '미술관', '도서관'],
    
    marriageOrNot: '결혼을 통해 안정과 행복을 찾을 수 있는 사주입니다. 적절한 시기에 좋은 인연을 만나 결혼할 가능성이 높습니다.',
    
    marriageMeaning: '결혼은 당신에게 인생의 안정과 새로운 성장의 기회를 의미합니다. 가족과 함께하는 삶에서 진정한 행복을 찾을 수 있습니다.',
    
    idealPartner: '서로를 이해하고 존중하며, 대화가 잘 통하는 사람이 이상적입니다. 감정적으로 안정적이고 책임감 있는 파트너가 좋습니다.',
    
    marriageEffort: [
      '솔직하고 열린 대화 유지하기',
      '서로의 차이를 인정하고 존중하기',
      '감사와 배려의 마음 표현하기',
      '함께하는 시간의 질을 높이기',
      '갈등 시 감정적으로 대응하지 않기'
    ],
    
    childrenFortune: '자녀운이 좋은 편입니다. 자녀와의 관계가 원만하고, 자녀를 통해 기쁨과 보람을 느낄 수 있습니다.'
  };
}

/**
 * 직업운 분석 (제9장)
 */
export interface CareerFortune {
  talents: string[];           // 나의 재능은 무엇일까?
  maximize: string[];          // 재능을 극대화하기 위한 방법은?
  strengths: string[];         // 일할 때 나의 강점은?
  weaknesses: string[];        // 일할 때 나의 약점은?
  suitableJobs: string[];      // 내가 성공할 수 있는 직업은?
  suitableCompany: string;     // 나와 잘 맞는 직장은?
  longTermSkills: string[];    // 장기적으로 어떤 역량을 키우면 좋을까?
  unsuitableJobs: string[];    // 나랑 안 맞는 일은?
  helpfulPeople: string;       // 내 커리어를 도와줄 사람들은?
  avoidPeople: string;         // 직장에서 피해야 할 사람은?
  businessPotential: string;   // 내 사업을 해도 될까?
}

export function analyzeCareer(saju: SajuData, elements: { [key: string]: number }): CareerFortune {
  const strongestElement = Object.entries(elements)
    .sort(([,a], [,b]) => b - a)[0][0];
  
  const jobsByElement: { [key: string]: string[] } = {
    '목': ['교육', '상담', '출판', '의료', '환경', '디자인'],
    '화': ['미디어', '예술', '마케팅', '영업', '연예', '방송'],
    '토': ['부동산', '건설', '요식업', '유통', '농업', '금융'],
    '금': ['법조', '회계', '금융', '기계', '제조', '보안'],
    '수': ['IT', '연구', '물류', '무역', '여행', '컨설팅']
  };
  
  return {
    talents: [
      '논리적 사고와 분석력',
      '창의적인 문제 해결',
      '뛰어난 커뮤니케이션 능력',
      '꼼꼼하고 체계적인 업무 처리'
    ],
    
    maximize: [
      '관련 분야의 전문 교육과 자격증 취득',
      '꾸준한 자기 계발과 학습',
      '실무 경험을 통한 역량 강화',
      '멘토를 찾아 조언 구하기'
    ],
    
    strengths: [
      '책임감이 강하고 신뢰할 수 있음',
      '끈기와 인내심이 있음',
      '세부적인 것까지 꼼꼼히 챙김',
      '팀워크를 중시하고 협력을 잘함'
    ],
    
    weaknesses: [
      '때로는 완벽주의로 스트레스 받을 수 있음',
      '결정을 내리는데 시간이 오래 걸릴 수 있음',
      '변화에 적응하는데 시간이 필요함'
    ],
    
    suitableJobs: jobsByElement[strongestElement] || ['다양한 분야에서 활약 가능'],
    
    suitableCompany: '안정적이고 체계적인 조직 문화를 가진 회사가 적합합니다. 복지가 잘 갖춰지고 장기 근속이 가능한 환경이 좋습니다.',
    
    longTermSkills: [
      '리더십과 관리 능력',
      '전문 분야의 깊이 있는 지식',
      '디지털 리터러시',
      '글로벌 역량 (외국어 등)'
    ],
    
    unsuitableJobs: [
      '극도로 빠른 의사결정이 필요한 직업',
      '육체적으로 힘든 노동',
      '불규칙한 근무 시간의 직업',
      '위험도가 매우 높은 직업'
    ],
    
    helpfulPeople: '경험이 풍부한 선배나 멘토, 그리고 긍정적이고 협력적인 동료들이 당신의 커리어에 도움이 됩니다.',
    
    avoidPeople: '지나치게 경쟁적이거나 비협조적인 사람, 부정적인 에너지를 가진 사람은 피하는 것이 좋습니다.',
    
    businessPotential: '사업 가능성이 있습니다. 다만 충분한 준비와 자본, 그리고 신뢰할 수 있는 파트너가 필요합니다. 안정적인 직장 생활을 먼저 하며 경험을 쌓는 것도 좋은 방법입니다.'
  };
}

/**
 * 건강운 분석 (제10장)
 */
export interface HealthFortune {
  overall: string;                    // 건강운 총운
  constitution: string;               // 나의 타고난 체질과 건강 상태
  vulnerableAreas: string[];          // 부상위험이 있는 신체부위
  suitableExercise: string[];         // 나와 잘 맞는 운동은?
  avoidExercise: string[];           // 이런 운동은 조심하세요
  dietRecommendations: string[];      // 내 건강에 좋은 식습관은?
  supplements: string[];              // 추천 영양제
  lifestyle: string;                  // 내가 잘 맞는 생활 패턴은?
  
  // 시기별 주의사항
  healthIssues: string;              // 조심해야 할 건강 이슈
  earlyLife: string;                 // 초년기
  midLife: string;                   // 중년기
  lateLife: string;                  // 말년기
}

export function analyzeHealth(saju: SajuData, elements: { [key: string]: number }): HealthFortune {
  const weakestElement = Object.entries(elements)
    .sort(([,a], [,b]) => a - b)[0][0];
  
  const healthByElement: { [key: string]: any } = {
    '목': {
      areas: ['간', '담', '근육', '인대'],
      exercise: ['요가', '스트레칭', '산책', '등산'],
      avoid: ['과격한 운동', '무리한 근력 운동'],
      diet: ['녹색 채소', '신맛 나는 음식', '충분한 수분'],
      supplements: ['간 건강 영양제', '비타민 B군']
    },
    '화': {
      areas: ['심장', '혈관', '눈', '혀'],
      exercise: ['수영', '조깅', '자전거', '댄스'],
      avoid: ['과도한 유산소', '더운 환경에서의 운동'],
      diet: ['쓴맛 나는 음식', '붉은색 과일', '적당한 매운맛'],
      supplements: ['오메가3', '코엔자임Q10', '루테인']
    },
    '토': {
      areas: ['위', '비장', '소화기', '피부'],
      exercise: ['걷기', '필라테스', '가벼운 웨이트'],
      avoid: ['과식 후 운동', '과격한 운동'],
      diet: ['소화 잘되는 음식', '단맛의 곡물', '규칙적인 식사'],
      supplements: ['소화효소', '프로바이오틱스', '종합비타민']
    },
    '금': {
      areas: ['폐', '대장', '피부', '코'],
      exercise: ['호흡 운동', '태극권', '가벼운 유산소'],
      avoid: ['추운 곳에서 운동', '먼지 많은 환경'],
      diet: ['흰색 음식', '매운맛 (적당히)', '따뜻한 음료'],
      supplements: ['비타민 C', '프로폴리스', '아연']
    },
    '수': {
      areas: ['신장', '방광', '생식기', '뼈'],
      exercise: ['수영', '아쿠아로빅', '근력 운동'],
      avoid: ['과도한 체중 부하', '탈수 위험 운동'],
      diet: ['짠맛 (적당히)', '검은색 음식', '충분한 수분'],
      supplements: ['칼슘', '비타민 D', '마그네슘']
    }
  };
  
  const healthInfo = healthByElement[weakestElement] || healthByElement['목'];
  
  return {
    overall: '전반적으로 건강한 편이나, 스트레스 관리와 규칙적인 생활이 중요합니다. 예방적 건강 관리를 통해 건강을 유지하세요.',
    
    constitution: '선천적으로 균형잡힌 체질이나, 약한 부분에 대한 관리가 필요합니다. 규칙적인 운동과 올바른 식습관이 중요합니다.',
    
    vulnerableAreas: healthInfo.areas,
    suitableExercise: healthInfo.exercise,
    avoidExercise: healthInfo.avoid,
    dietRecommendations: healthInfo.diet,
    supplements: healthInfo.supplements,
    
    lifestyle: '규칙적인 수면 시간을 유지하고, 아침형 인간의 생활 패턴이 건강에 좋습니다. 스트레스를 적절히 관리하고 충분한 휴식을 취하세요.',
    
    healthIssues: `${weakestElement} 기운이 약하므로 ${healthInfo.areas.join(', ')} 건강에 특히 신경 쓰세요. 정기적인 건강검진이 중요합니다.`,
    
    earlyLife: '성장기에는 골고루 영양을 섭취하고 적절한 운동으로 체력을 키우세요. 기초 체력을 탄탄히 하는 것이 중요합니다.',
    
    midLife: '중년기에는 스트레스와 과로를 조심하고, 정기 검진을 통해 건강을 체크하세요. 만성 질환 예방이 중요합니다.',
    
    lateLife: '말년기에는 무리하지 않고 편안한 생활을 유지하세요. 가벼운 운동과 적절한 식사로 건강을 지키세요.'
  };
}
