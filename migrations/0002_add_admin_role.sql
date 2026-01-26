-- 사용자 테이블에 role 컬럼 추가
ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user';

-- 관리자 계정 생성 (비밀번호: admin1234)
-- bcrypt 해시: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
INSERT INTO users (email, password_hash, name, role, created_at, updated_at)
VALUES (
  'admin@saju.com',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  '관리자',
  'admin',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT(email) DO UPDATE SET
  role = 'admin',
  updated_at = CURRENT_TIMESTAMP;

-- role 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
