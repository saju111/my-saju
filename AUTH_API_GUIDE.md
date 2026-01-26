# 사주 명리학 시스템 - 회원가입 & 사주 저장 API 가이드

## 📋 목차
1. [개요](#개요)
2. [인증 API](#인증-api)
3. [사주 저장 API](#사주-저장-api)
4. [사용 예시](#사용-예시)
5. [데이터베이스 스키마](#데이터베이스-스키마)

---

## 개요

사주 명리학 시스템에 **이메일 회원가입**과 **사주 저장** 기능이 추가되었습니다.
- **인증 방식**: JWT (JSON Web Token)
- **데이터베이스**: Cloudflare D1 (SQLite 기반)
- **토큰 유효기간**: 7일

---

## 인증 API

### 1. 회원가입 (Register)

**POST** `/api/auth/register`

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "홍길동"
}
```

#### Response (Success)
```json
{
  "success": true,
  "message": "회원가입이 완료되었습니다.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동"
  }
}
```

#### 검증 규칙
- 이메일: 유효한 이메일 형식
- 비밀번호: 최소 6자 이상
- 이름: 선택사항

---

### 2. 로그인 (Login)

**POST** `/api/auth/login`

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Response (Success)
```json
{
  "success": true,
  "message": "로그인이 완료되었습니다.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동"
  }
}
```

---

### 3. 사용자 정보 조회 (Profile)

**GET** `/api/auth/me`

#### Headers
```
Authorization: Bearer {token}
```

#### Response (Success)
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "홍길동",
    "created_at": "2026-01-26 00:00:00"
  }
}
```

---

## 사주 저장 API

### 1. 사주 저장 (Save)

**POST** `/api/saju/save`

#### Headers
```
Authorization: Bearer {token}
Content-Type: application/json
```

#### Request Body
```json
{
  "name": "홍길동",
  "gender": "male",
  "birth_year": 1990,
  "birth_month": 5,
  "birth_day": 15,
  "birth_hour": 10,
  "time_type": 3,
  "calendar_type": "solar",
  "is_leap_month": false,
  "saju_data": {
    "사주계산결과": "전체 사주 분석 데이터..."
  }
}
```

#### Response (Success)
```json
{
  "success": true,
  "message": "사주가 저장되었습니다.",
  "id": 1
}
```

---

### 2. 사주 목록 조회 (List)

**GET** `/api/saju/list`

#### Headers
```
Authorization: Bearer {token}
```

#### Response (Success)
```json
{
  "success": true,
  "records": [
    {
      "id": 1,
      "name": "홍길동",
      "gender": "male",
      "birth_year": 1990,
      "birth_month": 5,
      "birth_day": 15,
      "birth_hour": 10,
      "time_type": null,
      "calendar_type": "solar",
      "is_leap_month": 0,
      "created_at": "2026-01-26 00:00:00"
    }
  ]
}
```

---

### 3. 사주 상세 조회 (Detail)

**GET** `/api/saju/:id`

#### Headers
```
Authorization: Bearer {token}
```

#### Response (Success)
```json
{
  "success": true,
  "record": {
    "id": 1,
    "name": "홍길동",
    "gender": "male",
    "birth_year": 1990,
    "birth_month": 5,
    "birth_day": 15,
    "birth_hour": 10,
    "time_type": null,
    "calendar_type": "solar",
    "is_leap_month": false,
    "saju_data": {
      "사주계산결과": "..."
    },
    "created_at": "2026-01-26 00:00:00"
  }
}
```

---

### 4. 사주 삭제 (Delete)

**DELETE** `/api/saju/:id`

#### Headers
```
Authorization: Bearer {token}
```

#### Response (Success)
```json
{
  "success": true,
  "message": "사주가 삭제되었습니다."
}
```

---

## 사용 예시

### JavaScript/TypeScript 예시

```javascript
// 1. 회원가입
const registerResponse = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123',
    name: '홍길동'
  })
});
const { token } = await registerResponse.json();

// 2. 사주 계산 및 저장
const calculateResponse = await fetch('http://localhost:3000/api/calculate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: '홍길동',
    gender: 'male',
    year: 1990,
    month: 5,
    day: 15,
    hour: 10,
    calendarType: 'solar'
  })
});
const sajuData = await calculateResponse.json();

// 3. 사주 저장
const saveResponse = await fetch('http://localhost:3000/api/saju/save', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: '홍길동',
    gender: 'male',
    birth_year: 1990,
    birth_month: 5,
    birth_day: 15,
    birth_hour: 10,
    calendar_type: 'solar',
    saju_data: sajuData.data
  })
});

// 4. 사주 목록 조회
const listResponse = await fetch('http://localhost:3000/api/saju/list', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { records } = await listResponse.json();
```

---

## 데이터베이스 스키마

### users 테이블
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### saju_records 테이블
```sql
CREATE TABLE saju_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  gender TEXT NOT NULL,
  birth_year INTEGER NOT NULL,
  birth_month INTEGER NOT NULL,
  birth_day INTEGER NOT NULL,
  birth_hour INTEGER,
  time_type INTEGER,
  calendar_type TEXT NOT NULL,
  is_leap_month INTEGER DEFAULT 0,
  saju_data TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 환경 변수 설정

### 로컬 개발 (.dev.vars)
```bash
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
```

### 프로덕션 (Wrangler Secret)
```bash
npx wrangler pages secret put JWT_SECRET --project-name webapp
```

---

## 보안 참고사항

1. **비밀번호 해싱**: SHA-256 사용 (프로덕션에서는 bcrypt 권장)
2. **JWT 토큰**: HS256 알고리즘 사용
3. **토큰 저장**: 클라이언트에서 localStorage 또는 sessionStorage 사용
4. **HTTPS**: 프로덕션 환경에서는 반드시 HTTPS 사용
5. **환경 변수**: JWT_SECRET은 절대 노출하지 말 것

---

## 에러 응답 형식

모든 에러는 다음 형식으로 반환됩니다:

```json
{
  "error": "에러 메시지"
}
```

주요 에러 코드:
- **400**: 잘못된 요청 (Bad Request)
- **401**: 인증 필요 (Unauthorized)
- **404**: 리소스를 찾을 수 없음 (Not Found)
- **409**: 리소스 충돌 (이메일 중복 등)
- **500**: 서버 오류 (Internal Server Error)

---

## 마이그레이션 실행

### 로컬 개발 환경
```bash
# D1 데이터베이스 마이그레이션 실행
npx wrangler d1 execute webapp-production --local --file=./migrations/0001_create_users_and_saju_tables.sql
```

### 프로덕션 환경
```bash
# 프로덕션 D1 데이터베이스 마이그레이션 실행
npx wrangler d1 execute webapp-production --file=./migrations/0001_create_users_and_saju_tables.sql
```

---

## 테스트

모든 API는 `curl` 명령으로 테스트할 수 있습니다:

```bash
# 회원가입
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test1234","name":"테스트"}' | jq

# 로그인
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test1234"}' | jq

# 사주 목록 조회 (토큰 필요)
TOKEN="your_jwt_token_here"
curl http://localhost:3000/api/saju/list \
  -H "Authorization: Bearer $TOKEN" | jq
```
