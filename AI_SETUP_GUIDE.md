# AI 실시간 일주 분석 설정 가이드

## 개요
사주 명리학 v4.5부터 **일주 데이터가 없을 때 AI가 실시간으로 생성**하는 기능이 추가되었습니다.

## AI 서비스 선택

### 옵션 1: OpenAI (ChatGPT) - 추천 ⭐
- **모델**: GPT-5
- **장점**: 매우 안정적이고 높은 품질
- **비용**: 약 $0.02-0.05 per request
- **가입**: https://platform.openai.com

### 옵션 2: Google Gemini
- **모델**: Gemini 2.0 Flash
- **장점**: 빠르고 무료 쿼터 제공
- **비용**: 무료 (일일 제한 있음)
- **가입**: https://aistudio.google.com

### 옵션 3: 둘 다 설정 (권장) ✨
- OpenAI가 실패하면 자동으로 Gemini 시도
- 더 안정적인 서비스 제공

## 설정 방법

### 1단계: API 키 발급

#### OpenAI API 키 발급
1. https://platform.openai.com 접속
2. 회원가입 또는 로그인
3. 우측 상단 프로필 → "API keys" 클릭
4. "+ Create new secret key" 클릭
5. 이름 입력 후 생성
6. **생성된 키를 복사** (다시 볼 수 없으니 주의!)

#### Gemini API 키 발급
1. https://aistudio.google.com/apikey 접속
2. Google 계정으로 로그인
3. "Create API key" 클릭
4. 프로젝트 선택 또는 신규 생성
5. **생성된 키를 복사**

### 2단계: 로컬 개발 환경 설정

#### .dev.vars 파일 수정
```bash
cd /home/user/webapp
nano .dev.vars
```

#### API 키 입력
```bash
# 공공데이터포털 API 인증키
PUBLIC_DATA_API_KEY=your_api_key_here

# OpenAI API (선택사항)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_BASE_URL=https://api.openai.com/v1

# Google Gemini API (선택사항)
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**주의사항:**
- `sk-proj-`로 시작하는 키는 OpenAI 키입니다
- `AIzaSy`로 시작하는 키는 Gemini 키입니다
- `.dev.vars` 파일은 Git에 커밋되지 않습니다 (안전)

#### 서비스 재시작
```bash
cd /home/user/webapp
fuser -k 3000/tcp 2>/dev/null || true
pm2 delete all
pm2 start ecosystem.config.cjs
```

### 3단계: 프로덕션 배포 설정

#### Cloudflare Pages Secret 설정
```bash
# OpenAI 키 설정
npx wrangler pages secret put OPENAI_API_KEY --project-name webapp
# 입력 프롬프트에서 키 입력

# Gemini 키 설정
npx wrangler pages secret put GEMINI_API_KEY --project-name webapp
# 입력 프롬프트에서 키 입력

# 설정된 시크릿 확인
npx wrangler pages secret list --project-name webapp
```

#### 배포
```bash
npm run deploy:prod
```

## 테스트

### 로컬 테스트
```bash
# 일주 데이터가 없는 사주 입력 (예: 1990-05-15)
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "테스트",
    "gender": "male",
    "year": "1990",
    "month": "5",
    "day": "15",
    "timeType": "6",
    "calendarType": "solar"
  }'
```

### 로그 확인
```bash
# PM2 로그 확인 (AI 호출 과정 확인)
pm2 logs --nostream

# 예상 로그:
# [AI DayMaster] 🆕 Generating new analysis for 경진
# [AI DayMaster] 🔄 Trying OpenAI for 경진...
# [AI DayMaster] ✅ Generated with OpenAI for 경진
```

## 작동 방식

### 3단계 폴백 시스템
```
1차: OpenAI GPT-5 시도
      ↓ 실패 시
2차: Gemini 2.0 Flash 시도
      ↓ 실패 시
3차: 기본 템플릿 사용
```

### 캐싱 시스템
- 한 번 생성된 일주는 메모리에 저장
- 동일 일주 재요청 시 즉시 반환
- API 호출 비용 절감

### 로그 메시지
- 🆕 새로운 AI 생성 시작
- 🔄 API 호출 중
- ✅ 성공적으로 생성
- ✨ 캐시에서 불러옴
- ⚠️ 기본 템플릿 사용

## 비용 예상

### OpenAI (GPT-5)
- Input: ~500 tokens = $0.01
- Output: ~2000 tokens = $0.04
- **총 약 $0.05 per 일주**

### Gemini (2.0 Flash)
- 무료: 분당 15 요청, 일일 1500 요청
- 유료: $0.00001875 per request
- **거의 무료**

### 권장 설정
- **소규모 (일 10회 미만)**: Gemini만 사용
- **중규모 (일 10-100회)**: OpenAI + Gemini 폴백
- **대규모 (일 100회 이상)**: OpenAI 전용

## 문제 해결

### API 키가 작동하지 않을 때
1. 키가 올바르게 복사되었는지 확인
2. OpenAI 계정에 결제 정보가 등록되었는지 확인
3. Gemini API가 활성화되었는지 확인
4. 서비스를 재시작했는지 확인

### 로그에서 "❌ OpenAI failed" 표시
- API 키가 설정되지 않았거나 잘못됨
- 요금 한도 초과
- 네트워크 연결 문제

### 로그에서 "⚠️ Using default template" 표시
- 양쪽 API 모두 실패
- 기본 템플릿으로 폴백됨
- 기능은 정상 작동하지만 내용이 간소화됨

## 지원
문제가 해결되지 않으면:
1. PM2 로그 확인: `pm2 logs --nostream`
2. 환경변수 확인: `cat .dev.vars`
3. API 키 재발급 시도

## 라이선스 및 주의사항
- OpenAI 및 Gemini API 사용은 각 플랫폼의 이용약관을 따릅니다
- API 키는 절대 공개하지 마세요
- .dev.vars 파일을 Git에 커밋하지 마세요
- 비용이 발생할 수 있으니 모니터링하세요
