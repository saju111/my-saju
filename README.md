# 사주 명리학 - 사주팔자 풀이 서비스

## 프로젝트 개요
- **이름**: 사주 명리학 (Saju Fortune Telling)
- **목표**: 전통 사주 명리학을 기반으로 사주팔자를 계산하고 해석하는 웹 서비스
- **주요 기능**: 
  - **✨ 개인 정보 입력 (이름, 성별)**
  - **✨ 음력/양력 구분 선택**
  - **✨ 전통 12시진(자축인묘) 시간 입력**
  - 생년월일시 입력을 통한 사주팔자 계산
  - 한국천문연구원 공공데이터 API 연동
  - 입춘(立春) 기준 정확한 연주 계산
  - 음력 정보 표시 및 변환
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

### ✨ 개인 정보 입력 (v2.1 신규)
- **이름 입력**
  - 결과 화면에 이름 표시
  - 선택적 입력 (입력 안 해도 사주 계산 가능)
  
- **성별 선택**
  - 남성/여성 선택
  - 성별별 아이콘 표시 (♂/♀)
  
- **음력/양력 구분**
  - 양력(☀️) 또는 음력(🌙) 선택
  - 음력 입력 시 자동으로 양력 변환
  - 윤달 정보 지원 (향후)
  
- **전통 시간 입력**
  - 12지지 시간 선택 (자축인묘진사오미신유술해)
  - 각 시진의 시간대 표시
  - 예: 오시(午時) - 11:00~13:00

### ✅ 사주팔자 계산 (개선됨)
- 연주(年柱), 월주(月柱), 일주(日柱), 시주(時柱) 계산
- 천간(天干)과 지지(地支) 60갑자 체계
- **입춘(立春) 기준 정확한 연주 계산**
  - 입춘 이전 출생자는 전년도로 계산
  - 예: 1990년 2월 3일생 → 1989년 기사년으로 계산
- 1900년~2100년 범위 지원

### ✨ 한국천문연구원 공공데이터 API 연동 (신규)
- **공공데이터포털 API 지원**
  - 한국천문연구원 특일정보 API 연동
  - 24절기 정보 수신 (준비됨)
  - API 키 설정 시 자동 활성화
- **음력 정보 표시**
  - 양력 → 음력 변환 (근사값)
  - API 연동 시 더 정확한 정보 제공
  - 윤달 정보 포함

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
- **음력 정보 표시 카드**
- **입춘 이전 출생 안내 메시지**

## 공공데이터 API 설정 방법

### 1. API 키 발급
1. [공공데이터포털](https://www.data.go.kr/) 회원가입 및 로그인
2. "한국천문연구원_특일 정보" API 검색
3. 활용신청 후 API 인증키 발급받기
4. 승인 대기 (보통 1-2시간 소요)

### 2. 로컬 개발 환경 설정
```bash
# .dev.vars 파일에 API 키 설정
echo 'PUBLIC_DATA_API_KEY=your_actual_api_key_here' > .dev.vars
```

### 3. 프로덕션 환경 설정 (Cloudflare Pages)
```bash
# Cloudflare Pages 시크릿으로 등록
wrangler pages secret put PUBLIC_DATA_API_KEY --project-name webapp
```

### 4. API 연동 확인
```bash
# 헬스 체크로 API 연동 상태 확인
curl http://localhost:3000/api/health
# publicDataApiConfigured: true 이면 정상 연동
```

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
  lunarInfo?: {      // 음력 정보 (신규)
    year: number;
    month: number;
    day: number;
    isLeapMonth: boolean;
  };
  isBeforeIpchun?: boolean; // 입춘 이전 출생 여부
}
```

### API 요청 형식 (개선됨)
```json
{
  "name": "홍길동",
  "gender": "male",
  "calendarType": "solar",
  "year": 1990,
  "month": 5,
  "day": 15,
  "timeType": 7,
  "isLeapMonth": false
}
```

**파라미터 설명:**
- `name` (string, optional): 이름
- `gender` (string): "male" 또는 "female"
- `calendarType` (string): "solar" (양력) 또는 "lunar" (음력)
- `year` (number): 년도
- `month` (number): 월
- `day` (number): 일
- `timeType` (number): 0-11 (12지지 시간)
  - 0: 자시(子時) 23:00-01:00
  - 1: 축시(丑時) 01:00-03:00
  - 2: 인시(寅時) 03:00-05:00
  - 3: 묘시(卯時) 05:00-07:00
  - 4: 진시(辰時) 07:00-09:00
  - 5: 사시(巳時) 09:00-11:00
  - 6: 오시(午時) 11:00-13:00
  - 7: 미시(未時) 13:00-15:00
  - 8: 신시(申時) 15:00-17:00
  - 9: 유시(酉時) 17:00-19:00
  - 10: 술시(戌時) 19:00-21:00
  - 11: 해시(亥時) 21:00-23:00
- `isLeapMonth` (boolean, optional): 윤달 여부 (음력일 때만)

### API 응답 형식 (v2.1 개선)
```json
{
  "success": true,
  "data": {
    "saju": { ... },
    "elements": { ... },
    "tenGods": { ... },
    "personality": "...",
    "seasonal": { ... },
    "personalInfo": {
      "name": "홍길동",
      "gender": "male",
      "inputCalendarType": "solar",
      "inputDate": {
        "year": 1990,
        "month": 5,
        "day": 15
      }
    },
    "astronomyInfo": {
      "lunar": {
        "year": 1990,
        "month": 5,
        "day": 19,
        "isLeapMonth": false
      },
      "solarTerms": [],
      "apiConnected": false
    }
  }
}
```

## 사용자 가이드

1. **메인 페이지 접속**
   - 웹 브라우저에서 서비스 URL에 접속합니다

2. **개인 정보 입력 (v2.1 개선)**
   - **이름**: 이름을 입력하세요 (선택사항)
   - **성별**: 남성 또는 여성 선택
   - **달력 구분**: 양력 또는 음력 선택

3. **생년월일시 입력**
   - **년도**: 1900~2100년 사이 입력
   - **월**: 1~12월
   - **일**: 1~31일
   - **시간**: 12지지 시간 선택
     - 자시(子時): 23:00~01:00
     - 축시(丑時): 01:00~03:00
     - 인시(寅時): 03:00~05:00
     - 묘시(卯時): 05:00~07:00
     - 진시(辰時): 07:00~09:00
     - 사시(巳時): 09:00~11:00
     - 오시(午時): 11:00~13:00
     - 미시(未時): 13:00~15:00
     - 신시(申時): 15:00~17:00
     - 유시(酉時): 17:00~19:00
     - 술시(戌時): 19:00~21:00
     - 해시(亥時): 21:00~23:00

4. **사주 풀이하기 버튼 클릭**
   - 입력한 정보를 바탕으로 사주를 계산합니다

5. **결과 확인**
   - 개인 정보 카드 (이름, 성별, 생년월일)
   - 사주팔자 (四柱八字)
   - 음력 정보
   - 입춘 이전 출생 안내 (해당시)
   - 오행 분석 (五行)
   - 성격 분석
   - 십성 분석 (十星)

## 기술 스택
- **백엔드**: Hono (Cloudflare Workers)
- **프론트엔드**: HTML + TailwindCSS + Vanilla JavaScript
- **외부 API**: 한국천문연구원 공공데이터 API (선택적)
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
│       ├── analyzer.ts    # 사주 분석 로직
│       ├── astronomy.ts   # 천문 데이터 API 연동
│       └── lunar-converter.ts # 음력 변환 및 시간 변환 (v2.1 신규)
├── dist/                  # 빌드 결과물
├── .dev.vars              # 환경 변수 (로컬 개발용)
├── package.json
├── wrangler.jsonc        # Cloudflare 설정
└── vite.config.ts        # Vite 설정
```

## 주요 개선 사항

### 🎯 v2.1 (2026-01-22) - 개인 정보 및 사용성 개선
1. **개인 정보 입력**
   - 이름 입력 필드 추가
   - 성별 선택 (남성/여성)
   - 결과 화면에 개인 정보 카드 표시

2. **음력/양력 구분**
   - 달력 타입 선택 기능
   - 음력 입력 시 자동 양력 변환
   - 명확한 아이콘 표시 (☀️/🌙)

3. **전통 시간 입력**
   - 12지지 시간 선택으로 변경
   - 각 시진의 시간대 표시
   - 더 직관적인 전통 명칭 사용

4. **UI/UX 개선**
   - 입력 폼 재구성 및 정리
   - 성별별 아이콘 및 색상
   - 개인 정보 카드 레이아웃
   - 더 명확한 정보 계층 구조

### 🎯 v2.0 (2026-01-22) - 정확도 향상
1. **입춘 기준 연주 계산**
   - 사주 명리학의 전통적 기준 적용
   - 입춘 이전 출생자 자동 전년도 처리
   - UI에 명확한 안내 메시지 표시

2. **월주 계산 개선**
   - 절입일 고려한 정확한 월주 계산
   - 연간에 따른 월간 자동 매칭

3. **음력 정보 추가**
   - 양력 → 음력 자동 변환
   - 윤달 정보 표시
   - 근사값 계산 (API 없이도 작동)

4. **공공데이터포털 API 지원**
   - 한국천문연구원 데이터 활용 준비
   - 24절기 정보 수신 가능
   - API 키 선택적 설정

## 아직 구현되지 않은 기능
- ⏳ 24절기 정확한 날짜 기반 월주 계산
- ⏳ 대운(大運) 계산
- ⏳ 궁합 분석
- ⏳ 사용자 이력 저장 (Cloudflare D1)
- ⏳ 상세한 운세 해석
- ⏳ 십이운성 분석
- ⏳ 신살(神煞) 분석

## 향후 개발 권장 사항

### 우선순위 높음
1. **공공데이터 API 완전 통합**
   - 24절기 정확한 날짜로 월주 계산 개선
   - 실시간 천문 데이터 활용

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
- **버전**: 2.1 (개인 정보 및 전통 시간 입력)

## 로컬 개발

### 환경 설정
```bash
# .dev.vars 파일 생성 (선택적)
echo 'PUBLIC_DATA_API_KEY=your_api_key_here' > .dev.vars
```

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
# 기본 접속
curl http://localhost:3000

# 사주 계산 (입춘 이전)
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"year": 1990, "month": 2, "day": 3, "hour": 14}'

# 사주 계산 (일반)
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"year": 1990, "month": 5, "day": 15, "hour": 14}'

# API 상태 확인
curl http://localhost:3000/api/health
```

### 로그 확인
```bash
pm2 logs webapp --nostream
```

## API 테스트 예제

```bash
# 양력 사주 계산 (남성)
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "홍길동",
    "gender": "male",
    "calendarType": "solar",
    "year": 1990,
    "month": 5,
    "day": 15,
    "timeType": 7
  }'

# 음력 사주 계산 (여성)
curl -X POST http://localhost:3000/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "이순신",
    "gender": "female",
    "calendarType": "lunar",
    "year": 1990,
    "month": 4,
    "day": 20,
    "timeType": 3,
    "isLeapMonth": false
  }'

# 헬스 체크 (API 연동 상태 확인)
curl http://localhost:3000/api/health
```

## 라이선스
이 프로젝트는 학습 및 개인 사용 목적으로 제작되었습니다.

## 주의사항
- 이 서비스는 전통 사주 명리학을 기반으로 하지만, 간소화된 알고리즘을 사용합니다
- 입춘 기준 연주 계산이 적용되어 있으나, 정확한 절입 시각까지는 고려하지 않습니다
- 음력 변환은 근사값을 사용하며, 공공데이터 API 연동 시 더 정확한 정보를 제공합니다
- 실제 전문가의 감정과 다를 수 있으므로 참고 목적으로만 사용해주시기 바랍니다

## 변경 이력

### v2.1 (2026-01-22)
- ✨ 이름 입력 필드 추가
- ✨ 성별 선택 기능 (남성/여성)
- ✨ 음력/양력 달력 구분 선택
- ✨ 12지지 전통 시간 입력으로 변경
- ✨ 음력 → 양력 자동 변환 기능
- ✨ 개인 정보 카드 결과 표시
- 🎨 UI/UX 대폭 개선
- 📝 입력 폼 재구성 및 정리

### v2.0 (2026-01-22)
- ✨ 한국천문연구원 공공데이터 API 연동 기능 추가
- ✨ 입춘 기준 정확한 연주 계산 적용
- ✨ 음력 정보 표시 기능 추가
- 🐛 월주 계산 로직 수정 및 개선
- 📝 UI에 입춘 이전 출생 안내 메시지 추가
- 📝 API 응답에 천문 정보 포함

### v1.0 (2026-01-22)
- 🎉 초기 버전 출시
- ✅ 기본 사주팔자 계산 기능
- ✅ 오행, 십성, 성격 분석
