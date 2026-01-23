/**
 * AI 기반 실시간 일주 분석 생성기
 * OpenAI와 Gemini API를 사용하여 데이터가 없는 일주를 실시간으로 생성
 * 폴백 순서: OpenAI → Gemini → 기본 템플릿
 */

import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { DayMasterAnalysis } from './daymaster-analysis';

// 환경변수 타입 정의
export interface AIEnv {
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  GEMINI_API_KEY?: string;
}

// OpenAI 클라이언트 초기화
let openaiClient: OpenAI | null = null;
let currentOpenAIConfig: string | null = null;

function getOpenAIClient(env: AIEnv): OpenAI {
  const config = `${env.OPENAI_API_KEY}:${env.OPENAI_BASE_URL}`;
  
  // 설정이 변경되었거나 클라이언트가 없으면 새로 생성
  if (!openaiClient || currentOpenAIConfig !== config) {
    openaiClient = new OpenAI({
      apiKey: env.OPENAI_API_KEY || process.env.OPENAI_API_KEY,
      baseURL: env.OPENAI_BASE_URL || process.env.OPENAI_BASE_URL,
    });
    currentOpenAIConfig = config;
  }
  
  return openaiClient;
}

// Gemini 클라이언트 초기화
let geminiClient: GoogleGenerativeAI | null = null;
let currentGeminiKey: string | null = null;

function getGeminiClient(env: AIEnv): GoogleGenerativeAI {
  const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not found');
  }
  
  // 키가 변경되었거나 클라이언트가 없으면 새로 생성
  if (!geminiClient || currentGeminiKey !== apiKey) {
    geminiClient = new GoogleGenerativeAI(apiKey);
    currentGeminiKey = apiKey;
  }
  
  return geminiClient;
}

/**
 * 일주 정보 매핑
 */
const DAY_PILLAR_INFO: { [key: string]: { stem: string; branch: string; element: string } } = {
  '갑자': { stem: '갑(甲)', branch: '자(子)', element: '목(木)과 수(水)' },
  '을축': { stem: '을(乙)', branch: '축(丑)', element: '목(木)과 토(土)' },
  '병인': { stem: '병(丙)', branch: '인(寅)', element: '화(火)와 목(木)' },
  '정묘': { stem: '정(丁)', branch: '묘(卯)', element: '화(火)와 목(木)' },
  '무진': { stem: '무(戊)', branch: '진(辰)', element: '토(土)와 토(土)' },
  '기사': { stem: '기(己)', branch: '사(巳)', element: '토(土)와 화(火)' },
  '경오': { stem: '경(庚)', branch: '오(午)', element: '금(金)과 화(火)' },
  '신미': { stem: '신(辛)', branch: '미(未)', element: '금(金)과 토(土)' },
  '임신': { stem: '임(壬)', branch: '신(申)', element: '수(水)와 금(金)' },
  '계유': { stem: '계(癸)', branch: '유(酉)', element: '수(水)와 금(金)' },
  '갑술': { stem: '갑(甲)', branch: '술(戌)', element: '목(木)과 토(土)' },
  '을해': { stem: '을(乙)', branch: '해(亥)', element: '목(木)과 수(水)' },
  '병자': { stem: '병(丙)', branch: '자(子)', element: '화(火)와 수(水)' },
  '정축': { stem: '정(丁)', branch: '축(丑)', element: '화(火)와 토(土)' },
  '무인': { stem: '무(戊)', branch: '인(寅)', element: '토(土)와 목(木)' },
  '기묘': { stem: '기(己)', branch: '묘(卯)', element: '토(土)와 목(木)' },
  '경진': { stem: '경(庚)', branch: '진(辰)', element: '금(金)과 토(土)' },
  '신사': { stem: '신(辛)', branch: '사(巳)', element: '금(金)과 화(火)' },
  '임오': { stem: '임(壬)', branch: '오(午)', element: '수(水)와 화(火)' },
  '계미': { stem: '계(癸)', branch: '미(未)', element: '수(水)와 토(土)' },
  '갑신': { stem: '갑(甲)', branch: '신(申)', element: '목(木)과 금(金)' },
  '을유': { stem: '을(乙)', branch: '유(酉)', element: '목(木)과 금(金)' },
  '병술': { stem: '병(丙)', branch: '술(戌)', element: '화(火)와 토(土)' },
  '정해': { stem: '정(丁)', branch: '해(亥)', element: '화(火)와 수(水)' },
  '무자': { stem: '무(戊)', branch: '자(子)', element: '토(土)와 수(水)' },
  '기축': { stem: '기(己)', branch: '축(丑)', element: '토(土)와 토(土)' },
  '경인': { stem: '경(庚)', branch: '인(寅)', element: '금(金)과 목(木)' },
  '신묘': { stem: '신(辛)', branch: '묘(卯)', element: '금(金)과 목(木)' },
  '임진': { stem: '임(壬)', branch: '진(辰)', element: '수(水)와 토(土)' },
  '계사': { stem: '계(癸)', branch: '사(巳)', element: '수(水)와 화(火)' },
  '갑오': { stem: '갑(甲)', branch: '오(午)', element: '목(木)과 화(火)' },
  '을미': { stem: '을(乙)', branch: '미(未)', element: '목(木)과 토(土)' },
  '병신': { stem: '병(丙)', branch: '신(申)', element: '화(火)와 금(金)' },
  '정유': { stem: '정(丁)', branch: '유(酉)', element: '화(火)와 금(金)' },
  '무술': { stem: '무(戊)', branch: '술(戌)', element: '토(土)와 토(土)' },
  '기해': { stem: '기(己)', branch: '해(亥)', element: '토(土)와 수(水)' },
  '경자': { stem: '경(庚)', branch: '자(子)', element: '금(金)과 수(水)' },
  '신축': { stem: '신(辛)', branch: '축(丑)', element: '금(金)과 토(土)' },
  '임인': { stem: '임(壬)', branch: '인(寅)', element: '수(水)와 목(木)' },
  '계묘': { stem: '계(癸)', branch: '묘(卯)', element: '수(水)와 목(木)' },
  '갑진': { stem: '갑(甲)', branch: '진(辰)', element: '목(木)과 토(土)' },
  '을사': { stem: '을(乙)', branch: '사(巳)', element: '목(木)과 화(火)' },
  '병오': { stem: '병(丙)', branch: '오(午)', element: '화(火)와 화(火)' },
  '정미': { stem: '정(丁)', branch: '미(未)', element: '화(火)와 토(土)' },
  '무신': { stem: '무(戊)', branch: '신(申)', element: '토(土)와 금(金)' },
  '기유': { stem: '기(己)', branch: '유(酉)', element: '토(土)와 금(金)' },
  '경술': { stem: '경(庚)', branch: '술(戌)', element: '금(金)과 토(土)' },
  '신해': { stem: '신(辛)', branch: '해(亥)', element: '금(金)과 수(水)' },
  '임자': { stem: '임(壬)', branch: '자(子)', element: '수(水)와 수(水)' },
  '계축': { stem: '계(癸)', branch: '축(丑)', element: '수(水)와 토(土)' },
  '갑인': { stem: '갑(甲)', branch: '인(寅)', element: '목(木)과 목(木)' },
  '을묘': { stem: '을(乙)', branch: '묘(卯)', element: '목(木)과 목(木)' },
  '병진': { stem: '병(丙)', branch: '진(辰)', element: '화(火)와 토(土)' },
  '정사': { stem: '정(丁)', branch: '사(巳)', element: '화(火)와 화(火)' },
  '무오': { stem: '무(戊)', branch: '오(午)', element: '토(土)와 화(火)' },
  '기미': { stem: '기(己)', branch: '미(未)', element: '토(土)와 토(土)' },
  '경신': { stem: '경(庚)', branch: '신(申)', element: '금(金)과 금(金)' },
  '신유': { stem: '신(辛)', branch: '유(酉)', element: '금(金)과 금(金)' },
  '임술': { stem: '임(壬)', branch: '술(戌)', element: '수(水)와 토(土)' },
  '계해': { stem: '계(癸)', branch: '해(亥)', element: '수(水)와 수(水)' }
};

/**
 * AI를 사용하여 일주 분석 생성 (OpenAI)
 */
async function generateWithOpenAI(dayPillar: string, pillarInfo: any, env: AIEnv): Promise<DayMasterAnalysis> {
  const client = getOpenAIClient(env);

  const systemPrompt = `당신은 사주명리학 전문가입니다. 일주(日柱) 분석을 매우 상세하고 깊이 있게 작성해주세요.

응답은 반드시 다음 JSON 형식으로 작성하되, 각 항목을 충분히 길고 구체적으로 작성해주세요:

{
  "character": {
    "overview": "나는 어떤 사람일까? (10줄 이상의 매우 상세한 성격 분석)",
    "strengths": ["장점 1", "장점 2", ... "장점 10"],
    "weaknesses": ["단점 1", "단점 2", ... "단점 10"]
  },
  "lifestyle": {
    "livingStyle": "생활 양식 (8줄 이상의 구체적인 일상 생활 패턴)",
    "behaviorPattern": "행동 성향 (8줄 이상의 구체적인 행동 패턴)",
    "innateTemperament": "타고난 기질과 성품 (8줄 이상의 깊이 있는 분석)",
    "relationshipStyle": "나의 대인성향 (8줄 이상의 인간관계 방식)"
  }
}

중요 지침:
1. overview는 최소 10줄 이상, 매우 구체적이고 실용적으로 작성
2. strengths와 weaknesses는 각각 정확히 10개씩 작성
3. livingStyle, behaviorPattern, innateTemperament, relationshipStyle은 각각 최소 8줄 이상 작성
4. 모든 내용은 실생활에 적용 가능한 구체적인 조언 포함
5. 한국어로 정중하고 품격있게 작성
6. 응답은 순수한 JSON만 반환 (마크다운 없이)`;

  const userPrompt = `${dayPillar} 일주에 대한 매우 상세한 분석을 작성해주세요.

일주 정보:
- 천간: ${pillarInfo.stem}
- 지지: ${pillarInfo.branch}
- 오행: ${pillarInfo.element}

${dayPillar} 일주는 천간 ${pillarInfo.stem}과 지지 ${pillarInfo.branch}의 조합으로, ${pillarInfo.element}의 에너지를 가지고 있습니다.

전통 사주명리학 이론을 바탕으로, 이 일주를 가진 사람의 성격, 재능, 생활 방식, 대인관계 등을 매우 깊이 있고 구체적으로 분석해주세요.`;

  const completion = await client.chat.completions.create({
    model: 'gpt-5',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.8,
    max_tokens: 4000,
  });

  const content = completion.choices[0].message.content;
  if (!content) {
    throw new Error('Empty response from OpenAI');
  }

  const analysis = JSON.parse(content) as DayMasterAnalysis;
  
  // 검증
  if (!analysis.character?.overview || !analysis.character?.strengths || !analysis.character?.weaknesses) {
    throw new Error('Invalid analysis structure: missing character fields');
  }
  
  if (!analysis.lifestyle?.livingStyle || !analysis.lifestyle?.behaviorPattern) {
    throw new Error('Invalid analysis structure: missing lifestyle fields');
  }

  console.log(`[AI DayMaster] ✅ Generated with OpenAI for ${dayPillar}`);
  return analysis;
}

/**
 * AI를 사용하여 일주 분석 생성 (Gemini)
 */
async function generateWithGemini(dayPillar: string, pillarInfo: any, env: AIEnv): Promise<DayMasterAnalysis> {
  const genAI = getGeminiClient(env);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `당신은 사주명리학 전문가입니다. ${dayPillar} 일주에 대한 매우 상세한 분석을 작성해주세요.

일주 정보:
- 천간: ${pillarInfo.stem}
- 지지: ${pillarInfo.branch}
- 오행: ${pillarInfo.element}

${dayPillar} 일주는 천간 ${pillarInfo.stem}과 지지 ${pillarInfo.branch}의 조합으로, ${pillarInfo.element}의 에너지를 가지고 있습니다.

전통 사주명리학 이론을 바탕으로, 이 일주를 가진 사람의 성격, 재능, 생활 방식, 대인관계 등을 매우 깊이 있고 구체적으로 분석해주세요.

응답은 반드시 다음 JSON 형식으로 작성하되, 각 항목을 충분히 길고 구체적으로 작성해주세요:

{
  "character": {
    "overview": "나는 어떤 사람일까? (10줄 이상의 매우 상세한 성격 분석)",
    "strengths": ["장점 1", "장점 2", ... "장점 10"],
    "weaknesses": ["단점 1", "단점 2", ... "단점 10"]
  },
  "lifestyle": {
    "livingStyle": "생활 양식 (8줄 이상의 구체적인 일상 생활 패턴)",
    "behaviorPattern": "행동 성향 (8줄 이상의 구체적인 행동 패턴)",
    "innateTemperament": "타고난 기질과 성품 (8줄 이상의 깊이 있는 분석)",
    "relationshipStyle": "나의 대인성향 (8줄 이상의 인간관계 방식)"
  }
}

중요 지침:
1. overview는 최소 10줄 이상, 매우 구체적이고 실용적으로 작성
2. strengths와 weaknesses는 각각 정확히 10개씩 작성
3. livingStyle, behaviorPattern, innateTemperament, relationshipStyle은 각각 최소 8줄 이상 작성
4. 모든 내용은 실생활에 적용 가능한 구체적인 조언 포함
5. 한국어로 정중하고 품격있게 작성
6. 응답은 순수한 JSON만 반환 (마크다운 없이)`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  if (!text) {
    throw new Error('Empty response from Gemini');
  }

  // JSON 추출 (마크다운 제거)
  let jsonText = text.trim();
  if (jsonText.startsWith('```json')) {
    jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  } else if (jsonText.startsWith('```')) {
    jsonText = jsonText.replace(/```\n?/g, '');
  }

  const analysis = JSON.parse(jsonText) as DayMasterAnalysis;
  
  // 검증
  if (!analysis.character?.overview || !analysis.character?.strengths || !analysis.character?.weaknesses) {
    throw new Error('Invalid analysis structure: missing character fields');
  }
  
  if (!analysis.lifestyle?.livingStyle || !analysis.lifestyle?.behaviorPattern) {
    throw new Error('Invalid analysis structure: missing lifestyle fields');
  }

  console.log(`[AI DayMaster] ✅ Generated with Gemini for ${dayPillar}`);
  return analysis;
}

/**
 * 기본 템플릿 생성
 */
function generateDefaultTemplate(dayPillar: string, pillarInfo: any): DayMasterAnalysis {
  console.log(`[AI DayMaster] ⚠️ Using default template for ${dayPillar}`);
  
  return {
    character: {
      overview: `${dayPillar} 일주는 천간 ${pillarInfo.stem}과 지지 ${pillarInfo.branch}의 조합으로 이루어져 있으며, ${pillarInfo.element}의 특성을 지니고 있습니다. 이 일주를 가진 사람은 전통적으로 성실하고 책임감이 강하며, 자신의 목표를 향해 꾸준히 나아가는 성향을 가지고 있습니다. 타인과의 관계에서 진실되고 정직하며, 신뢰를 중시하는 경향이 있습니다. 또한 변화에 대응하는 능력이 있으며, 새로운 환경에 적응하는 유연성을 보입니다. 일에 대한 열정이 있고, 주어진 역할을 충실히 수행하는 특성을 지니고 있습니다.`,
      strengths: [
        '성실하고 근면한 성격',
        '책임감이 강하고 신뢰할 수 있음',
        '목표 지향적이고 계획적',
        '인내심이 있고 끈기가 있음',
        '정직하고 진실된 태도',
        '타인을 배려하는 마음',
        '학습 능력이 뛰어남',
        '문제 해결 능력이 있음',
        '긍정적인 사고방식',
        '협력적이고 팀워크가 좋음'
      ],
      weaknesses: [
        '때로는 융통성이 부족할 수 있음',
        '변화에 적응하는데 시간이 걸릴 수 있음',
        '자기 표현이 서툴 수 있음',
        '지나치게 신중하여 기회를 놓칠 수 있음',
        '타인의 의견을 너무 많이 고려함',
        '완벽주의 성향이 스트레스가 될 수 있음',
        '감정 표현이 부족할 수 있음',
        '우유부단할 때가 있음',
        '자신감이 부족할 수 있음',
        '과도한 걱정을 하는 경향'
      ]
    },
    lifestyle: {
      livingStyle: '규칙적이고 계획적인 생활을 선호합니다. 안정적인 환경을 추구하며, 꾸준한 노력으로 목표를 달성하는 스타일입니다. 일상에서 정해진 루틴을 따르는 것을 편안하게 여기며, 예상치 못한 변화보다는 예측 가능한 패턴을 선호합니다. 건강한 생활습관을 유지하려고 노력하며, 균형 잡힌 삶을 추구합니다. 집과 가족을 중시하며, 안정된 환경 속에서 자신의 능력을 발휘합니다.',
      behaviorPattern: '신중하고 계획적으로 행동하며, 한 번 시작한 일은 끝까지 완수하려는 성향이 있습니다. 결정을 내리기 전에 충분히 고민하고 분석하는 편이며, 즉흥적인 행동보다는 준비된 행동을 선호합니다. 타인과의 약속을 중시하며, 시간과 규칙을 잘 지키는 편입니다. 문제가 발생하면 체계적으로 접근하여 해결책을 찾으려고 노력합니다.',
      innateTemperament: '타고난 책임감과 성실함을 지니고 있으며, 정직하고 진실된 성품을 가지고 있습니다. 타인을 존중하고 배려하는 마음이 있으며, 공정함을 중시합니다. 내면적으로는 섬세하고 감수성이 풍부하며, 타인의 감정에 공감하는 능력이 있습니다. 안정과 조화를 추구하는 성향이 강하며, 갈등 상황을 피하려는 경향이 있습니다.',
      relationshipStyle: '진지하고 깊이 있는 관계를 추구하며, 신뢰를 매우 중요하게 생각합니다. 친구나 동료와의 관계에서 충실하고 의리 있는 모습을 보이며, 장기적인 관계를 선호합니다. 처음 만나는 사람에게는 다소 조심스러울 수 있지만, 시간이 지나면서 깊은 유대감을 형성합니다. 타인의 말을 경청하고 이해하려는 자세를 가지고 있으며, 갈등보다는 조화를 추구합니다.'
    }
  };
}

/**
 * AI를 사용하여 일주 분석 생성 (통합 함수 - 이중 폴백)
 */
export async function generateDayMasterAnalysis(dayPillar: string, env: AIEnv = {}): Promise<DayMasterAnalysis> {
  const pillarInfo = DAY_PILLAR_INFO[dayPillar];
  
  if (!pillarInfo) {
    throw new Error(`Unknown day pillar: ${dayPillar}`);
  }

  // 1차 시도: OpenAI
  try {
    console.log(`[AI DayMaster] 🔄 Trying OpenAI for ${dayPillar}...`);
    return await generateWithOpenAI(dayPillar, pillarInfo, env);
  } catch (openaiError) {
    console.error(`[AI DayMaster] ❌ OpenAI failed:`, openaiError);
    
    // 2차 시도: Gemini
    try {
      console.log(`[AI DayMaster] 🔄 Trying Gemini for ${dayPillar}...`);
      return await generateWithGemini(dayPillar, pillarInfo, env);
    } catch (geminiError) {
      console.error(`[AI DayMaster] ❌ Gemini failed:`, geminiError);
      
      // 3차 시도: 기본 템플릿
      console.log(`[AI DayMaster] ⚠️ Using default template for ${dayPillar}`);
      return generateDefaultTemplate(dayPillar, pillarInfo);
    }
  }
}

/**
 * 메모리 캐시 (동일 일주 재요청 방지)
 */
const analysisCache = new Map<string, DayMasterAnalysis>();

/**
 * 캐시를 활용한 일주 분석 조회
 */
export async function getDayMasterAnalysisWithAI(dayPillar: string, env: AIEnv = {}): Promise<DayMasterAnalysis> {
  // 캐시 확인
  if (analysisCache.has(dayPillar)) {
    console.log(`[AI DayMaster] ✨ Using cached analysis for ${dayPillar}`);
    return analysisCache.get(dayPillar)!;
  }

  // AI로 생성
  console.log(`[AI DayMaster] 🆕 Generating new analysis for ${dayPillar}`);
  const analysis = await generateDayMasterAnalysis(dayPillar, env);
  
  // 캐시에 저장
  analysisCache.set(dayPillar, analysis);
  
  return analysis;
}
