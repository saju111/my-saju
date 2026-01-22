# 사주 명리학 - 사주팔자 풀이 서비스

## 프로젝트 개요
- **이름**: 사주 명리학 (Saju Fortune Telling)
- **목표**: 전통 사주 명리학을 기반으로 사주팔자를 계산하고 해석하는 웹 서비스
- **주요 기능**: 
  - 생년월일시 입력을 통한 사주팔자 계산
  - 오행(五行) 분석
  - 십성(十星) 분석
  - 성격 분석 (일간 기준)
  - 띠와 출생 계절 정보

## URL
- **개발 서버**: https://3000-i1c7zdggjw2c7rbntxioo-5c13a017.sandbox.novita.ai
- **API 엔드포인트**: 
  - `POST /api/calculate` - 사주 계산 API
  - `GET /api/health` - 헬스 체크

## 완성된 기능

### ✅ 사주팔자 계산
- 연주(年柱), 월주(月柱), 일주(日柱), 시주(時柱) 계산
- 천간(天干)과 지지(地支) 60갑자 체계
- 1900년~2100년 범위 지원

### ✅ 오행 분석
- 목(木), 화(火), 토(土), 금(金), 수(水) 분석
- 오행 균형도 계산
- 가장 강한/약한 오행 판별

### ✅ 십성 분석
- 일간을 기준으로 한 십성 계산
- 비견, 겁재, 식신, 상관, 편재, 정재, 편관, 정관, 편인, 정인

### ✅ 성격 분석
- 일간(日干) 기준 성격 특성 제공
- 10가지 천간별 성격 분석

### ✅ 반응형 UI
- 모바일 친화적 디자인
- 그라데이션 배경과 현대적인 카드 레이아웃
- TailwindCSS + FontAwesome 아이콘

## 데이터 구조

### 사주 계산 데이터
```typescript
interface SajuData {
  year: string;      // 연주 (예: 경오)
  month: string;     // 월주
  day: string;       // 일주
  hour: string;      // 시주
  yearStem: string;  // 년간
  yearBranch: string; // 년지
  monthStem: string; // 월간
  monthBranch: string; // 월지
  dayStem: string;   // 일간 (본인)
  dayBranch: string; // 일지
  hourStem: string;  // 시간
  hourBranch: string; // 시지
}
```

### API 요청 형식
```json
{
  "year": 1990,
  "month": 5,
  "day": 15,
  "hour": 14
}
```

### API 응답 형식
```json
{
  "success": true,
  "data": {
    "saju": { ... },
    "elements": { ... },
    "tenGods": { ... },
    "personality": "...",
    "seasonal": { ... }
  }
}
```

## 사용자 가이드

1. **메인 페이지 접속**
   - 웹 브라우저에서 서비스 URL에 접속합니다

2. **생년월일시 입력**
   - 년도: 1900~2100년 사이 입력
   - 월: 1~12월
   - 일: 1~31일
   - 시간: 0~23시 (24시간 형식)

3. **사주 풀이하기 버튼 클릭**
   - 입력한 정보를 바탕으로 사주를 계산합니다

4. **결과 확인**
   - 사주팔자 (四柱八字)
   - 오행 분석 (五行)
   - 성격 분석
   - 십성 분석 (十星)

## 기술 스택
- **백엔드**: Hono (Cloudflare Workers)
- **프론트엔드**: HTML + TailwindCSS + Vanilla JavaScript
- **배포**: Cloudflare Pages
- **개발 도구**: Vite, TypeScript, Wrangler

## 프로젝트 구조
```
webapp/
├── src/
│   ├── index.tsx          # 메인 애플리케이션
│   ├── routes/
│   │   └── api.ts         # API 라우트
│   └── saju/
│       ├── constants.ts   # 사주 상수 (천간, 지지, 오행 등)
│       ├── calculator.ts  # 사주 계산 로직
│       └── analyzer.ts    # 사주 분석 로직
├── dist/                  # 빌드 결과물
├── package.json
├── wrangler.jsonc        # Cloudflare 설정
└── vite.config.ts        # Vite 설정
```

## 아직 구현되지 않은 기능
- ⏳ 음력 변환 (현재는 양력 기반)
- ⏳ 대운(大運) 계산
- ⏳ 궁합 분석
- ⏳ 사용자 이력 저장 (Cloudflare D1)
- ⏳ 상세한 운세 해석
- ⏳ 십이운성 분석
- ⏳ 신살(神煞) 분석

## 향후 개발 권장 사항

### 우선순위 높음
1. **음력 변환 기능 추가**
   - 정확한 절입일(입춘, 경칩 등) 계산
   - 음력-양력 변환 라이브러리 통합

2. **대운(大運) 계산**
   - 10년 단위 대운 계산
   - 세운(歲運) 분석

3. **상세 해석 강화**
   - 각 십성의 의미 설명
   - 오행 조화/부조화 구체적 해석

### 우선순위 중간
4. **사용자 기록 저장**
   - Cloudflare D1 데이터베이스 연동
   - 이전 조회 내역 저장

5. **궁합 분석**
   - 두 사람의 사주 비교
   - 상성 분석

6. **인쇄/공유 기능**
   - PDF 다운로드
   - 소셜 미디어 공유

### 우선순위 낮음
7. **십이운성 분석**
   - 12운성 위치 계산
   - 세부 해석

8. **신살 분석**
   - 각종 신살 계산
   - 길흉 판단

## 배포 상태
- **플랫폼**: Cloudflare Pages (로컬 개발 서버)
- **상태**: ✅ 활성
- **마지막 업데이트**: 2026-01-22

## 로컬 개발

### 빌드
```bash
npm run build
```

### 개발 서버 시작
```bash
pm2 start ecosystem.config.cjs
```

### 테스트
```bash
curl http://localhost:3000
```

### 로그 확인
```bash
pm2 logs webapp --nostream
```

## API 테스트 예제

```bash
# 사주 계산 API
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"year": 1990, "month": 5, "day": 15, "hour": 14}'

# 헬스 체크
curl http://localhost:3000/api/health
```

## 라이선스
이 프로젝트는 학습 및 개인 사용 목적으로 제작되었습니다.

## 주의사항
- 이 서비스는 전통 사주 명리학을 기반으로 하지만, 간소화된 알고리즘을 사용합니다
- 정확한 음력 변환이 구현되지 않았으므로, 실제 전문가의 감정과 다를 수 있습니다
- 참고 목적으로만 사용해주시기 바랍니다
