# 🤖 AI 실시간 일주 분석 설정 가이드

## 📌 개요

사주 명리학 웹앱은 **실시간으로 ChatGPT와 Gemini에서 일주 분석 데이터를 가져오는 기능**을 지원합니다!

일주 데이터가 없는 경우, 시스템이 자동으로:
1. **OpenAI (ChatGPT)** → 2. **Google Gemini** → 3. **기본 템플릿** 순서로 실시간 생성합니다.

---

## ✅ 현재 구현 상태

### 🎯 완료된 기능
- ✅ **OpenAI API 연동** (GPT-5 모델)
- ✅ **Google Gemini API 연동** (gemini-2.0-flash 모델)
- ✅ **3단계 폴백 시스템** (OpenAI → Gemini → 기본 템플릿)
- ✅ **자동 감지 및 생성** (일주 데이터 없을 시 자동 AI 호출)
- ✅ **메모리 캐싱** (동일 일주 재요청 시 캐시 사용, API 절약)
- ✅ **환경변수 기반 API 키 관리**
- ✅ **비동기 처리** (analyzeSaju 함수 async 처리)

### 📦 설치된 패키지
```json
{
  "openai": "^6.16.0",
  "@google/generative-ai": "^0.24.1"
}
```

---

## 🔧 API 키 설정 방법

### 1️⃣ **OpenAI API 키 발급** (ChatGPT)

1. **OpenAI 플랫폼 접속**: https://platform.openai.com/api-keys
2. **API 키 생성**: "Create new secret key" 버튼 클릭
3. **키 복사**: 생성된 API 키를 안전하게 복사 (다시 볼 수 없음)

### 2️⃣ **Google Gemini API 키 발급**

1. **Google AI Studio 접속**: https://aistudio.google.com/apikey
2. **API 키 생성**: "Create API Key" 버튼 클릭
3. **키 복사**: 생성된 API 키를 복사

---

## 🔐 로컬 개발 환경 설정

### `.dev.vars` 파일 수정

프로젝트 루트의 `.dev.vars` 파일을 열어 API 키를 입력하세요:

```bash
# 개발 환경 변수
# 이 파일은 .gitignore에 포함되어야 합니다

# 공공데이터포털 API 인증키
# https://www.data.go.kr/ 에서 발급받은 API 키를 입력하세요
# 한국천문연구원_특일 정보 API
PUBLIC_DATA_API_KEY=your_api_key_here

# AI API 키 (실시간 일주 분석용)
# OpenAI API: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxx
OPENAI_BASE_URL=https://api.openai.com/v1

# Google Gemini API: https://aistudio.google.com/apikey
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxx
```

**⚠️ 주의사항:**
- `.dev.vars` 파일은 `.gitignore`에 포함되어 Git에 업로드되지 않습니다
- API 키는 절대 공개 저장소에 올리지 마세요
- 로컬 개발 전용 파일입니다

---

## ☁️ Cloudflare Pages 프로덕션 배포 설정

프로덕션 환경에서는 **Cloudflare Pages 시크릿**으로 관리합니다:

```bash
# Cloudflare Pages 시크릿 설정
npx wrangler pages secret put OPENAI_API_KEY --project-name webapp
# → 입력 프롬프트: sk-proj-xxxxxxxxxxxxxxxxxxxxx

npx wrangler pages secret put OPENAI_BASE_URL --project-name webapp
# → 입력 프롬프트: https://api.openai.com/v1

npx wrangler pages secret put GEMINI_API_KEY --project-name webapp
# → 입력 프롬프트: AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxx
```

**확인:**
```bash
# 설정된 시크릿 목록 확인
npx wrangler pages secret list --project-name webapp
```

---

## 🧪 테스트 방법

### 1. 서버 재시작

API 키를 `.dev.vars`에 추가한 후, 서버를 재시작해야 합니다:

```bash
# 포트 3000 정리
fuser -k 3000/tcp 2>/dev/null || true

# 프로젝트 빌드
cd /home/user/webapp && npm run build

# PM2로 서버 재시작
cd /home/user/webapp && pm2 restart webapp

# 또는 완전히 새로 시작
cd /home/user/webapp && pm2 delete webapp
cd /home/user/webapp && pm2 start ecosystem.config.cjs
```

### 2. 로그 확인

```bash
# PM2 로그 확인 (실시간 로그 모니터링)
pm2 logs webapp --nostream

# 예상 로그 출력:
# [AI DayMaster] 🔄 Trying OpenAI for 경진...
# [AI DayMaster] ✅ Generated with OpenAI for 경진
# [AI DayMaster] ✨ Using cached analysis for 경진  (캐시 재사용)
```

### 3. API 테스트

```bash
# 일주 분석 테스트 (1990년 5월 15일 오시 생)
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "홍길동",
    "gender": "male",
    "calendarType": "solar",
    "year": 1990,
    "month": 5,
    "day": 15,
    "timeType": 6
  }' | jq '.data.dayMasterAnalysis.character.overview'

# 정상 작동 시 AI가 생성한 상세한 분석이 반환됩니다
```

---

## 🔍 AI 생성 동작 원리

### 자동 감지 메커니즘

1. **사용자가 사주 계산 요청**
   ```
   POST /api/calculate
   ```

2. **analyzer.ts에서 일주 데이터 확인**
   ```typescript
   const dayMasterResult = analyzeDayMaster(saju.day);
   
   // "데이터를 준비 중" 메시지가 있으면 데이터 없음으로 판단
   if (dayMasterResult.character.overview.includes('데이터를 준비 중')) {
     console.log(`[Analyzer] 일주 ${saju.day} 데이터 없음 - AI 생성 시작`);
     
     // AI로 실시간 생성
     analysis.dayMasterAnalysis = await getDayMasterAnalysisWithAI(saju.day, env);
   }
   ```

3. **AI 생성 프로세스 (3단계 폴백)**
   ```
   1차 시도: OpenAI (GPT-5)
      ↓ 실패
   2차 시도: Gemini (gemini-2.0-flash)
      ↓ 실패
   3차 시도: 기본 템플릿
   ```

4. **캐싱**
   ```typescript
   // 생성된 분석을 메모리에 캐싱
   analysisCache.set(dayPillar, analysis);
   
   // 이후 동일한 일주 요청 시 캐시에서 즉시 반환
   if (analysisCache.has(dayPillar)) {
     return analysisCache.get(dayPillar)!;
   }
   ```

---

## 📊 AI 생성 품질

AI가 생성하는 일주 분석은 다음 기준을 따릅니다:

### Character Analysis
- **overview**: 10줄 이상의 매우 상세한 성격 분석
- **strengths**: 정확히 10개의 장점
- **weaknesses**: 정확히 10개의 단점

### Lifestyle Analysis
- **livingStyle**: 8줄 이상의 구체적인 생활 양식
- **behaviorPattern**: 8줄 이상의 구체적인 행동 패턴
- **innateTemperament**: 8줄 이상의 타고난 기질 분석
- **relationshipStyle**: 8줄 이상의 대인관계 방식

---

## 💡 비용 절감 팁

### 1. 캐싱 활용
- 한 번 생성된 일주는 메모리에 캐싱됩니다
- 동일한 일주 재요청 시 API 호출 없이 즉시 응답
- 서버 재시작 시 캐시 초기화

### 2. 사전 생성
60갑자 모든 일주를 사전에 생성하여 파일로 저장:

```bash
# 전체 일주 데이터 생성 스크립트 실행
npm run generate-all-daymaster

# 생성된 데이터를 daymaster-data.ts에 저장
# 이후 AI 호출 없이 로컬 데이터 사용 가능
```

### 3. Gemini 우선 사용
- Gemini API는 OpenAI보다 저렴합니다
- 코드에서 순서를 변경하여 Gemini를 1순위로 설정 가능
- `ai-daymaster-generator.ts` 파일의 `generateDayMasterAnalysis` 함수 수정

---

## ❓ 문제 해결 (Troubleshooting)

### 1. API 키가 작동하지 않을 때

**증상:**
```
[AI DayMaster] ❌ OpenAI failed: Invalid API key
[AI DayMaster] ❌ Gemini failed: API key not valid
[AI DayMaster] ⚠️ Using default template
```

**해결 방법:**
1. `.dev.vars` 파일의 API 키를 다시 확인
2. API 키 앞뒤 공백 제거
3. OpenAI 키는 `sk-proj-` 또는 `sk-`로 시작
4. Gemini 키는 `AIzaSy`로 시작
5. 서버 재시작: `pm2 restart webapp`

### 2. 기본 템플릿만 반환될 때

**원인:**
- API 키가 설정되지 않음
- 요청한 일주에 이미 데이터가 있음 (AI 호출 안 함)
- API 할당량 초과

**확인 방법:**
```bash
# 로그 확인
pm2 logs webapp --nostream | grep "AI DayMaster"

# 환경변수 확인
cat .dev.vars
```

### 3. 서버가 느리게 응답

**원인:**
- AI API 호출은 3-10초 소요
- 첫 요청은 AI 생성으로 인해 느림
- 이후 요청은 캐시로 즉시 응답

**정상 동작:**
- 첫 요청: 3-10초 (AI 생성)
- 이후 요청: 0.1초 미만 (캐시)

### 4. 프로덕션에서 작동하지 않을 때

**원인:**
- Cloudflare Pages 시크릿 미설정

**해결:**
```bash
# 시크릿 확인
npx wrangler pages secret list --project-name webapp

# 시크릿 설정
npx wrangler pages secret put OPENAI_API_KEY --project-name webapp
npx wrangler pages secret put GEMINI_API_KEY --project-name webapp
```

---

## 📚 관련 파일

### 핵심 파일 목록
1. **`src/saju/ai-daymaster-generator.ts`**: AI 생성 로직
2. **`src/saju/analyzer.ts`**: 일주 분석 및 AI 호출
3. **`src/routes/api.ts`**: API 엔드포인트 및 환경변수 전달
4. **`.dev.vars`**: 로컬 개발 환경변수
5. **`wrangler.jsonc`**: Cloudflare 설정

---

## 🎉 완료!

이제 **실시간 AI 일주 분석 시스템**이 활성화되었습니다!

데이터가 없는 일주를 요청하면, ChatGPT나 Gemini가 자동으로 상세한 분석을 생성해줍니다.

**궁금한 점이 있으시면 README.md 파일의 v4.5 섹션을 참고하세요!**
