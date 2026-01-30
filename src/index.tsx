import { Hono } from 'hono';
import api from './routes/api';
import auth from './routes/auth';
import sajuStorage from './routes/saju-storage';
import admin from './routes/admin';
import aiChat from './routes/ai-chat';

const app = new Hono();

// API 라우트
app.route('/api', api);
app.route('/api/auth', auth);
app.route('/api/saju', sajuStorage);
app.route('/api/admin', admin);
app.route('/api/ai', aiChat);

// 회원가입 테스트 페이지
app.get('/test_register', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>회원가입 테스트</title>
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <style>
            body { font-family: sans-serif; padding: 20px; background: #f3f4f6; }
            .container { max-width: 400px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            h1 { color: #7c3aed; margin-bottom: 20px; }
            input { width: 100%; padding: 12px; margin-bottom: 15px; border: 2px solid #e5e7eb; border-radius: 8px; box-sizing: border-box; }
            button { width: 100%; padding: 12px; background: #7c3aed; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 16px; }
            button:hover { background: #6d28d9; }
            .result { margin-top: 20px; padding: 15px; border-radius: 8px; }
            .success { background: #d1fae5; color: #065f46; }
            .error { background: #fee2e2; color: #991b1b; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🔮 회원가입 테스트</h1>
            <form id="testForm">
                <input type="text" id="name" placeholder="이름" value="테스트사용자" required>
                <input type="email" id="email" placeholder="이메일" value="test@example.com" required>
                <input type="password" id="password" placeholder="비밀번호" value="test1234" required>
                <button type="submit">회원가입</button>
            </form>
            <div id="result"></div>
            <div style="margin-top: 20px; text-align: center;">
                <a href="/" style="color: #7c3aed; text-decoration: none;">← 메인 페이지로 돌아가기</a>
            </div>
        </div>
        
        <script>
            document.getElementById('testForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const name = document.getElementById('name').value;
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;
                const resultDiv = document.getElementById('result');
                
                resultDiv.innerHTML = '<p>처리 중...</p>';
                
                try {
                    const response = await axios.post('/api/auth/register', {
                        name: name,
                        email: email,
                        password: password
                    });
                    
                    if (response.data.success) {
                        resultDiv.className = 'result success';
                        resultDiv.innerHTML = \`
                            <h3>✅ 회원가입 성공!</h3>
                            <p><strong>이름:</strong> \${response.data.user.name}</p>
                            <p><strong>이메일:</strong> \${response.data.user.email}</p>
                            <p><strong>ID:</strong> \${response.data.user.id}</p>
                            <p style="font-size: 12px; margin-top: 10px;">JWT 토큰이 발급되었습니다.</p>
                        \`;
                        // 폼 초기화 및 이메일 자동 변경
                        document.getElementById('email').value = 'test' + Date.now() + '@example.com';
                    } else {
                        throw new Error('응답에 success가 없습니다');
                    }
                } catch (error) {
                    resultDiv.className = 'result error';
                    const errorMessage = error.response?.data?.error || error.message;
                    resultDiv.innerHTML = \`
                        <h3>❌ 회원가입 실패</h3>
                        <p>\${errorMessage}</p>
                        \${errorMessage.includes('이미 등록된') ? '<p style="font-size: 12px; margin-top: 10px;">위의 이메일 주소를 변경하고 다시 시도하세요.</p>' : ''}
                    \`;
                }
            });
        </script>
    </body>
    </html>
  `);
});

// 관리자 로그인 페이지
app.get('/admin/login', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>관리자 로그인 - 사주 명리학</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    </head>
    <body class="bg-gradient-to-br from-purple-600 to-blue-600 min-h-screen flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <div class="text-center mb-8">
                <i class="fas fa-user-shield text-6xl text-purple-600 mb-4"></i>
                <h1 class="text-3xl font-bold text-gray-800">관리자 로그인</h1>
                <p class="text-gray-600 mt-2">사주 명리학 관리 시스템</p>
            </div>

            <form id="loginForm" class="space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <i class="fas fa-envelope mr-2"></i>이메일
                    </label>
                    <input type="email" id="email" required
                           class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                           placeholder="admin@saju.com">
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                        <i class="fas fa-lock mr-2"></i>비밀번호
                    </label>
                    <input type="password" id="password" required
                           class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                           placeholder="••••••••">
                </div>

                <div id="errorMessage" class="hidden p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                </div>

                <button type="submit" id="loginBtn"
                        class="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center">
                    <i class="fas fa-sign-in-alt mr-2"></i>
                    <span>로그인</span>
                </button>
            </form>

            <div class="mt-6 text-center">
                <a href="/" class="text-purple-600 hover:text-purple-800 text-sm">
                    <i class="fas fa-arrow-left mr-1"></i>메인 페이지로 돌아가기
                </a>
            </div>
        </div>

        <script>
            document.getElementById('loginForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;
                const errorDiv = document.getElementById('errorMessage');
                const loginBtn = document.getElementById('loginBtn');
                
                errorDiv.classList.add('hidden');
                loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>로그인 중...';
                loginBtn.disabled = true;
                
                try {
                    const response = await axios.post('/api/auth/login', {
                        email: email,
                        password: password
                    });
                    
                    if (response.data.success && response.data.user.role === 'admin') {
                        localStorage.setItem('adminToken', response.data.token);
                        localStorage.setItem('adminUser', JSON.stringify(response.data.user));
                        window.location.href = '/admin';
                    } else if (response.data.success) {
                        errorDiv.textContent = '관리자 권한이 없습니다.';
                        errorDiv.classList.remove('hidden');
                        loginBtn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>로그인';
                        loginBtn.disabled = false;
                    }
                } catch (error) {
                    errorDiv.textContent = error.response?.data?.error || '로그인에 실패했습니다.';
                    errorDiv.classList.remove('hidden');
                    loginBtn.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>로그인';
                    loginBtn.disabled = false;
                }
            });

            // 이미 로그인되어 있으면 대시보드로 이동
            if (localStorage.getItem('adminToken')) {
                const user = JSON.parse(localStorage.getItem('adminUser') || '{}');
                if (user.role === 'admin') {
                    window.location.href = '/admin';
                }
            }
        </script>
    </body>
    </html>
  `);
});

// 메인 페이지
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>사주 명리학 v5.0 - AI 기반 종합 사주 풀이</title>
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
        <style>
          body {
            background: linear-gradient(135deg, #1a73e8 0%, #4285f4 50%, #34a853 100%);
            font-family: 'Google Sans', 'Malgun Gothic', sans-serif;
            min-height: 100vh;
            position: relative;
            overflow-x: hidden;
          }
          
          /* Gemini 스타일 배경 애니메이션 */
          body::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: 
              radial-gradient(circle at 20% 50%, rgba(66, 133, 244, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 50%, rgba(52, 168, 83, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 50% 80%, rgba(251, 188, 5, 0.2) 0%, transparent 50%);
            animation: geminiPulse 8s ease-in-out infinite;
            z-index: 0;
            pointer-events: none;
          }
          
          @keyframes geminiPulse {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 0.8; }
          }
          
          .container-wrapper {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            position: relative;
            z-index: 1;
          }
          
          .card {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 24px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.05);
            padding: 32px;
            margin-bottom: 24px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            transition: transform 0.3s, box-shadow 0.3s;
          }
          
          .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.08);
          }
          
          /* 탭 네비게이션 - Gemini 스타일 */
          .tab-container {
            background: rgba(255, 255, 255, 0.95);
            border-radius: 24px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            margin-bottom: 24px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
          }
          
          .tab-nav {
            display: flex;
            flex-wrap: wrap;
            border-bottom: 2px solid rgba(66, 133, 244, 0.1);
            background: linear-gradient(to right, rgba(26, 115, 232, 0.03), rgba(52, 168, 83, 0.03));
            padding: 8px;
            gap: 4px;
          }
          
          .tab-btn {
            flex: 1;
            min-width: 120px;
            padding: 14px 16px;
            background: transparent;
            border: none;
            cursor: pointer;
            font-size: 14px;
            font-weight: 600;
            color: #5f6368;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            border-radius: 12px;
            position: relative;
          }
          
          .tab-btn:hover {
            background: rgba(26, 115, 232, 0.08);
            color: #1a73e8;
          }
          
          .tab-btn.active {
            color: #1a73e8;
            background: white;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          }
          
          .tab-btn.active::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 20%;
            right: 20%;
            height: 3px;
            background: linear-gradient(90deg, #4285f4, #34a853);
            border-radius: 3px 3px 0 0;
          }
          
          .tab-content {
            display: none;
            padding: 24px;
            animation: fadeIn 0.3s;
          }
          
          .tab-content.active {
            display: block;
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          /* 오행 색상 */
          .element-wood { color: #3B82F6; }
          .element-fire { color: #EF4444; }
          .element-earth { color: #92400E; }
          .element-metal { color: #6B7280; }
          .element-water { color: #1F2937; }
          
          /* 섹션 스타일 */
          .section {
            margin-bottom: 32px;
          }
          
          .section-title {
            font-size: 20px;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 16px;
            padding-bottom: 8px;
            border-bottom: 2px solid #e5e7eb;
          }
          
          .sub-section {
            margin-bottom: 24px;
          }
          
          .sub-title {
            font-size: 16px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 12px;
          }
          
          /* 리스트 스타일 */
          .info-list {
            list-style: none;
            padding: 0;
          }
          
          .info-list li {
            padding: 8px 0;
            padding-left: 24px;
            position: relative;
          }
          
          .info-list li:before {
            content: "•";
            position: absolute;
            left: 8px;
            color: #7c3aed;
            font-weight: bold;
          }
          
          /* 인포 박스 */
          .info-box {
            background: #f9fafb;
            border-left: 4px solid #7c3aed;
            padding: 16px;
            margin: 16px 0;
            border-radius: 4px;
          }
          
          .info-box.success {
            border-left-color: #10b981;
            background: #f0fdf4;
          }
          
          .info-box.warning {
            border-left-color: #f59e0b;
            background: #fffbeb;
          }
          
          .info-box.danger {
            border-left-color: #ef4444;
            background: #fef2f2;
          }
          
          /* 태그 스타일 */
          .tag {
            display: inline-block;
            padding: 4px 12px;
            margin: 4px;
            background: #e5e7eb;
            border-radius: 16px;
            font-size: 14px;
            color: #374151;
          }
          
          .tag.primary {
            background: #ddd6fe;
            color: #6d28d9;
          }
          
          /* 그리드 레이아웃 */
          .grid-2 {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
          }
          
          /* 로딩 - Gemini 스타일 */
          .loading {
            text-align: center;
            padding: 60px;
          }
          
          .spinner {
            border: 4px solid rgba(66, 133, 244, 0.1);
            border-top: 4px solid #4285f4;
            border-right: 4px solid #34a853;
            border-bottom: 4px solid #fbbc05;
            border-left: 4px solid #ea4335;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: geminiSpin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
            margin: 0 auto 20px;
          }
          
          @keyframes geminiSpin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          /* 사주 테이블 - Gemini 스타일 */
          .saju-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0;
            margin: 20px 0;
            border: 2px solid #4285f4;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(66, 133, 244, 0.1);
          }
          }
          
          .saju-table th,
          .saju-table td {
            border: 1px solid #d1d5db;
            padding: 16px 12px;
            text-align: center;
          }
          
          .saju-table th {
            background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
            color: white;
            font-weight: 600;
            font-size: 14px;
          }
          
          .saju-table th:first-child {
            background: #4c1d95;
          }
          
          .saju-table td {
            background: white;
            font-size: 28px;
            font-weight: bold;
          }
          
          .day-pillar {
            background: #fef3c7 !important;
            border: 2px solid #f59e0b !important;
          }
          
          .saju-pillar-label {
            font-size: 12px;
            color: #6b7280;
            display: block;
            margin-top: 4px;
          }
          
          /* 헤더 스타일 */
          .main-header .header-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
          }
          
          .main-header .header-left {
            flex: 1;
          }
          
          .main-header .header-right {
            flex: 1;
            text-align: right;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
          }
          
          .main-title {
            font-size: 28px;
            font-weight: 700;
            background: linear-gradient(135deg, #1a73e8 0%, #4285f4 50%, #34a853 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin: 0;
            letter-spacing: -0.5px;
          }
          
          .main-subtitle {
            color: #5f6368;
            font-size: 14px;
            margin: 0;
            font-weight: 500;
          }
          
          .auth-buttons, .user-buttons {
            display: flex;
            gap: 8px;
            justify-content: flex-end;
          }
          
          .user-info {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 8px;
          }
          
          .user-name-display {
            color: #374151;
            font-weight: 600;
            font-size: 14px;
          }
          
          .btn-primary {
            background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%);
            color: white;
            padding: 12px 24px;
            border-radius: 24px;
            border: none;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
            font-size: 14px;
          }
          
          .btn-primary:hover {
            background: linear-gradient(135deg, #1557b0 0%, #1a73e8 100%);
            box-shadow: 0 6px 20px rgba(26, 115, 232, 0.4);
            transform: translateY(-2px);
          }
          
          .btn-secondary {
            background: white;
            color: #7c3aed;
            padding: 10px 20px;
            border-radius: 8px;
            border: 2px solid #7c3aed;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.2s;
            font-size: 14px;
          }
          
          .btn-outline {
            background: white;
            color: #7c3aed;
            padding: 8px 16px;
            border-radius: 8px;
            border: 2px solid #7c3aed;
            cursor: pointer;
            font-size: 13px;
            font-weight: 600;
            transition: all 0.2s;
          }
          
          .btn-gray {
            background: #6b7280;
            color: white;
            padding: 8px 16px;
            border-radius: 8px;
            border: none;
            cursor: pointer;
            font-size: 13px;
            font-weight: 600;
            transition: all 0.2s;
          }
          
          .btn-show-input {
            background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            border: none;
            cursor: pointer;
            font-weight: 600;
            box-shadow: 0 4px 6px rgba(124, 58, 237, 0.3);
            transition: transform 0.2s;
            margin-top: 8px;
          }
          
          .btn-show-input:hover {
            transform: scale(1.05);
          }
          
          /* 히어로 섹션 스타일 */
          .hero-section {
            background: linear-gradient(135deg, #1a73e8 0%, #4285f4 50%, #34a853 100%);
            color: white;
            text-align: center;
            padding: 64px 24px;
            margin-bottom: 32px;
            position: relative;
            overflow: hidden;
          }
          
          .hero-section::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: 
              radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px);
            background-size: 50px 50px;
            animation: gridMove 20s linear infinite;
          }
          
          @keyframes gridMove {
            0% { transform: translate(0, 0); }
            100% { transform: translate(50px, 50px); }
          }
          
          .hero-content {
            max-width: 800px;
            margin: 0 auto;
            position: relative;
            z-index: 1;
          }
          
          .hero-title {
            font-size: 42px;
            font-weight: 700;
            margin-bottom: 16px;
            letter-spacing: -1px;
            text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          
          .hero-subtitle {
            font-size: 18px;
            opacity: 0.95;
            margin-bottom: 32px;
            line-height: 1.8;
          }
          
          .hero-stats {
            display: flex;
            gap: 12px;
            justify-content: center;
            flex-wrap: wrap;
            margin-top: 32px;
          }
          
          .stat-item {
            background: rgba(255,255,255,0.2);
            padding: 12px 20px;
            border-radius: 8px;
            backdrop-filter: blur(10px);
          }
          
          /* 특징 그리드 */
          .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .feature-card {
            text-align: center;
            padding: 24px;
            border: 2px solid #e5e7eb;
            border-radius: 16px;
            background: white;
            transition: all 0.3s;
          }
          
          .feature-card:hover {
            border-color: #7c3aed;
            transform: translateY(-4px);
          }
          
          .feature-icon {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 16px;
          }
          
          .feature-title {
            font-size: 18px;
            font-weight: 700;
            margin-bottom: 8px;
            color: #1f2937;
          }
          
          .feature-description {
            color: #6b7280;
            font-size: 14px;
            line-height: 1.5;
          }
          
          /* 반응형 */
          @media (max-width: 768px) {
            body {
              padding: 0;
            }
            
            .container-wrapper {
              padding: 12px;
            }
            
            .card {
              padding: 16px;
              border-radius: 8px;
              margin-bottom: 16px;
            }
            
            /* 헤더 모바일 */
            .main-header .header-content {
              flex-direction: column;
              gap: 12px;
            }
            
            .main-header .header-left,
            .main-header .header-right {
              flex: unset;
              width: 100%;
              text-align: center;
            }
            
            .main-header .header-left > div {
              justify-content: center;
            }
            
            .main-header .header-right {
              align-items: center;
            }
            
            .main-title {
              font-size: 20px;
            }
            
            .main-subtitle {
              font-size: 12px;
            }
            
            .auth-buttons, .user-buttons {
              flex-wrap: wrap;
              justify-content: center;
            }
            
            .user-info {
              align-items: center;
              width: 100%;
            }
            
            .btn-primary, .btn-secondary, .btn-outline, .btn-gray {
              padding: 8px 16px;
              font-size: 13px;
            }
            
            .btn-text {
              display: none;
            }
            
            .btn-show-input {
              width: 100%;
              padding: 10px 16px;
              font-size: 14px;
            }
            
            /* 히어로 모바일 */
            .hero-section {
              padding: 32px 20px;
            }
            
            .hero-title {
              font-size: 24px;
            }
            
            .hero-subtitle {
              font-size: 15px;
            }
            
            .hero-stats {
              gap: 8px;
            }
            
            .stat-item {
              padding: 10px 16px;
              font-size: 13px;
            }
            
            /* 특징 그리드 모바일 */
            .features-grid {
              grid-template-columns: 1fr;
              gap: 12px;
            }
            
            .feature-card {
              padding: 20px;
            }
            
            .feature-icon {
              width: 48px;
              height: 48px;
            }
            
            .feature-icon i {
              font-size: 24px !important;
            }
            
            .feature-title {
              font-size: 16px;
            }
            
            .feature-description {
              font-size: 13px;
            }
            
            .tab-container {
              border-radius: 8px;
            }
            
            .tab-nav {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }
            
            .tab-btn {
              font-size: 12px;
              padding: 12px 8px;
              min-width: 100px;
              white-space: nowrap;
            }
            
            .tab-content {
              padding: 16px;
            }
            
            .grid-2 {
              grid-template-columns: 1fr;
            }
            
            .card > div:first-child {
              flex-direction: column !important;
            }
            
            .card > div:first-child > div {
              flex: 1 !important;
              text-align: center !important;
              margin: 8px 0;
            }
            
            /* 사주 테이블 모바일 */
            .saju-table {
              font-size: 12px;
              overflow-x: auto;
              display: block;
            }
            
            .saju-table th,
            .saju-table td {
              padding: 8px 6px;
              font-size: 14px;
            }
            
            .saju-table td {
              font-size: 20px;
            }
            
            /* 섹션 타이틀 */
            .section-title {
              font-size: 18px;
            }
            
            .sub-title {
              font-size: 15px;
            }
            
            /* 인포 박스 */
            .info-box {
              padding: 12px;
              margin: 12px 0;
            }
            
            /* 태그 */
            .tag {
              font-size: 12px;
              padding: 3px 10px;
            }
            
            /* 모달 */
            .modal-content {
              width: 95% !important;
              max-width: 95% !important;
              margin: 20px auto !important;
            }
            
            /* 폼 요소 */
            input, select, button {
              font-size: 16px !important; /* iOS 줌 방지 */
            }
            
            /* 헤더 */
            h1 {
              font-size: 24px !important;
            }
            
            h2 {
              font-size: 20px !important;
            }
            
            h3 {
              font-size: 18px !important;
            }
          }
          
          /* 작은 모바일 (480px 이하) */
          @media (max-width: 480px) {
            .container-wrapper {
              padding: 8px;
            }
            
            .card {
              padding: 12px;
            }
            
            .tab-btn {
              font-size: 11px;
              padding: 10px 6px;
              min-width: 80px;
            }
            
            .saju-table td {
              font-size: 16px;
            }
            
            .section-title {
              font-size: 16px;
            }
          }
        </style>
    </head>
    <body>
        <!-- 로그인 모달 -->
        <div id="loginModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
            <div style="background: white; border-radius: 16px; padding: 32px; width: 90%; max-width: 400px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2 style="font-size: 24px; font-weight: bold; color: #1f2937;">
                        <i class="fas fa-sign-in-alt mr-2 text-purple-600"></i>로그인
                    </h2>
                    <button id="closeLoginModal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280;">&times;</button>
                </div>
                <form id="loginForm">
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                            <i class="fas fa-envelope mr-1"></i>이메일
                        </label>
                        <input type="email" id="loginEmail" required 
                               style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; transition: border-color 0.2s;"
                               placeholder="example@email.com"
                               onfocus="this.style.borderColor='#7c3aed'" onblur="this.style.borderColor='#e5e7eb'">
                    </div>
                    <div style="margin-bottom: 24px;">
                        <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                            <i class="fas fa-lock mr-1"></i>비밀번호
                        </label>
                        <input type="password" id="loginPassword" required minlength="6"
                               style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; transition: border-color 0.2s;"
                               placeholder="최소 6자 이상"
                               onfocus="this.style.borderColor='#7c3aed'" onblur="this.style.borderColor='#e5e7eb'">
                    </div>
                    <button type="submit" style="width: 100%; padding: 12px; background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; transition: transform 0.2s;"
                            onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                        로그인
                    </button>
                </form>
                <div style="margin-top: 16px; text-align: center;">
                    <button id="showForgotPasswordModal" style="background: none; border: none; color: #7c3aed; font-size: 14px; cursor: pointer; text-decoration: underline;">
                        아이디/비밀번호 찾기
                    </button>
                </div>
                <div id="loginError" style="display: none; margin-top: 16px; padding: 12px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; color: #dc2626; font-size: 14px;"></div>
            </div>
        </div>

        <!-- 아이디/비밀번호 찾기 모달 -->
        <div id="forgotPasswordModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1001; justify-content: center; align-items: center; overflow-y: auto; padding: 20px;">
            <div style="background: white; border-radius: 16px; padding: 32px; width: 90%; max-width: 500px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2 style="font-size: 24px; font-weight: bold; color: #1f2937;">
                        <i class="fas fa-key mr-2 text-purple-600"></i>아이디/비밀번호 찾기
                    </h2>
                    <button id="closeForgotPasswordModal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280;">&times;</button>
                </div>

                <!-- 탭 메뉴 -->
                <div style="display: flex; border-bottom: 2px solid #e5e7eb; margin-bottom: 24px;">
                    <button id="findEmailTab" class="forgot-tab active" style="flex: 1; padding: 12px; border: none; background: none; font-size: 16px; font-weight: 600; color: #7c3aed; border-bottom: 3px solid #7c3aed; cursor: pointer;">
                        이메일 찾기
                    </button>
                    <button id="resetPasswordTab" class="forgot-tab" style="flex: 1; padding: 12px; border: none; background: none; font-size: 16px; font-weight: 600; color: #6b7280; border-bottom: 3px solid transparent; cursor: pointer;">
                        비밀번호 재설정
                    </button>
                </div>

                <!-- 이메일 찾기 폼 -->
                <div id="findEmailForm" class="forgot-content">
                    <p style="margin-bottom: 16px; color: #6b7280; font-size: 14px;">
                        가입 시 입력한 이름을 입력하시면 등록된 이메일 주소를 확인하실 수 있습니다.
                    </p>
                    <form id="findEmailSubmit">
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                                <i class="fas fa-user mr-1"></i>이름
                            </label>
                            <input type="text" id="findEmailName" required 
                                   style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;"
                                   placeholder="가입 시 입력한 이름">
                        </div>
                        <button type="submit" style="width: 100%; padding: 12px; background: #7c3aed; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;">
                            이메일 찾기
                        </button>
                    </form>
                    <div id="findEmailResult" style="display: none; margin-top: 16px; padding: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; color: #16a34a; font-size: 14px;"></div>
                    <div id="findEmailError" style="display: none; margin-top: 16px; padding: 12px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; color: #dc2626; font-size: 14px;"></div>
                </div>

                <!-- 비밀번호 재설정 폼 -->
                <div id="resetPasswordForm" class="forgot-content" style="display: none;">
                    <!-- Step 1: 이메일 입력 -->
                    <div id="resetStep1">
                        <p style="margin-bottom: 16px; color: #6b7280; font-size: 14px;">
                            가입하신 이메일 주소를 입력해주세요. 인증 코드를 발송해드립니다.
                        </p>
                        <form id="requestResetCodeSubmit">
                            <div style="margin-bottom: 16px;">
                                <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                                    <i class="fas fa-envelope mr-1"></i>이메일
                                </label>
                                <input type="email" id="resetEmail" required 
                                       style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;"
                                       placeholder="example@email.com">
                            </div>
                            <button type="submit" style="width: 100%; padding: 12px; background: #7c3aed; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;">
                                인증 코드 발송
                            </button>
                        </form>
                    </div>

                    <!-- Step 2: 인증 코드 입력 및 새 비밀번호 설정 -->
                    <div id="resetStep2" style="display: none;">
                        <p style="margin-bottom: 16px; color: #6b7280; font-size: 14px;">
                            발송된 6자리 인증 코드와 새로운 비밀번호를 입력해주세요.
                        </p>
                        <form id="resetPasswordSubmit">
                            <div style="margin-bottom: 16px;">
                                <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                                    <i class="fas fa-shield-alt mr-1"></i>인증 코드 (6자리)
                                </label>
                                <input type="text" id="resetCode" required maxlength="6" pattern="[0-9]{6}"
                                       style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 18px; text-align: center; letter-spacing: 8px;"
                                       placeholder="000000">
                                <p id="resetCodeDisplay" style="margin-top: 8px; padding: 8px; background: #fef3c7; border: 1px solid #fcd34d; border-radius: 4px; color: #92400e; font-size: 13px; text-align: center;">
                                    <!-- 개발용: 인증 코드가 여기에 표시됩니다 -->
                                </p>
                            </div>
                            <div style="margin-bottom: 16px;">
                                <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                                    <i class="fas fa-lock mr-1"></i>새 비밀번호
                                </label>
                                <input type="password" id="newPassword" required minlength="6"
                                       style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;"
                                       placeholder="최소 6자 이상">
                            </div>
                            <div style="margin-bottom: 24px;">
                                <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                                    <i class="fas fa-lock mr-1"></i>비밀번호 확인
                                </label>
                                <input type="password" id="confirmPassword" required minlength="6"
                                       style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;"
                                       placeholder="비밀번호 재입력">
                            </div>
                            <button type="submit" style="width: 100%; padding: 12px; background: #7c3aed; color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer;">
                                비밀번호 재설정
                            </button>
                            <button type="button" id="backToStep1" style="width: 100%; padding: 12px; margin-top: 8px; background: #f3f4f6; color: #374151; border: none; border-radius: 8px; font-size: 14px; cursor: pointer;">
                                이메일 다시 입력
                            </button>
                        </form>
                    </div>

                    <div id="resetPasswordSuccess" style="display: none; margin-top: 16px; padding: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; color: #16a34a; font-size: 14px;"></div>
                    <div id="resetPasswordError" style="display: none; margin-top: 16px; padding: 12px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; color: #dc2626; font-size: 14px;"></div>
                </div>
            </div>
        </div>

        <!-- 회원가입 모달 -->
        <div id="registerModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;">
            <div style="background: white; border-radius: 16px; padding: 32px; width: 90%; max-width: 400px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2 style="font-size: 24px; font-weight: bold; color: #1f2937;">
                        <i class="fas fa-user-plus mr-2 text-purple-600"></i>회원가입
                    </h2>
                    <button id="closeRegisterModal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280;">&times;</button>
                </div>
                <form id="registerForm">
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                            <i class="fas fa-user mr-1"></i>이름
                        </label>
                        <input type="text" id="registerName" 
                               style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; transition: border-color 0.2s;"
                               placeholder="홍길동"
                               onfocus="this.style.borderColor='#7c3aed'" onblur="this.style.borderColor='#e5e7eb'">
                    </div>
                    <div style="margin-bottom: 16px;">
                        <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                            <i class="fas fa-envelope mr-1"></i>이메일
                        </label>
                        <input type="email" id="registerEmail" required 
                               style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; transition: border-color 0.2s;"
                               placeholder="example@email.com"
                               onfocus="this.style.borderColor='#7c3aed'" onblur="this.style.borderColor='#e5e7eb'">
                    </div>
                    <div style="margin-bottom: 24px;">
                        <label style="display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 8px;">
                            <i class="fas fa-lock mr-1"></i>비밀번호
                        </label>
                        <input type="password" id="registerPassword" required minlength="6"
                               style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; transition: border-color 0.2s;"
                               placeholder="최소 6자 이상"
                               onfocus="this.style.borderColor='#7c3aed'" onblur="this.style.borderColor='#e5e7eb'">
                    </div>
                    <button type="submit" style="width: 100%; padding: 12px; background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); color: white; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; transition: transform 0.2s;"
                            onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                        가입하기
                    </button>
                </form>
                <div id="registerError" style="display: none; margin-top: 16px; padding: 12px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; color: #dc2626; font-size: 14px;"></div>
                <div id="registerSuccess" style="display: none; margin-top: 16px; padding: 12px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; color: #16a34a; font-size: 14px;"></div>
            </div>
        </div>

        <!-- 내 사주 목록 모달 -->
        <div id="mySajuModal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center; overflow-y: auto; padding: 20px;">
            <div style="background: white; border-radius: 16px; padding: 32px; width: 90%; max-width: 800px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2 style="font-size: 24px; font-weight: bold; color: #1f2937;">
                        <i class="fas fa-list mr-2 text-purple-600"></i>저장된 사주 목록
                    </h2>
                    <button id="closeMySajuModal" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #6b7280;">&times;</button>
                </div>
                <div id="sajuListContainer" style="display: grid; gap: 16px;">
                    <!-- 사주 목록이 여기에 동적으로 추가됩니다 -->
                </div>
            </div>
        </div>

        <div class="container-wrapper">
            <!-- 헤더 -->
            <div class="card main-header" style="margin-bottom: 20px; background: linear-gradient(135deg, rgba(124, 58, 237, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%);">
                <div class="header-content">
                    <div class="header-left">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(124, 58, 237, 0.3);">
                                <i class="fas fa-yin-yang" style="color: white; font-size: 24px;"></i>
                            </div>
                            <div>
                                <h1 class="main-title">
                                    사주 명리학 v5.0
                                </h1>
                                <p class="main-subtitle">
                                    <i class="fas fa-sparkles mr-1" style="color: #a855f7;"></i>AI 기반 종합 사주 풀이
                                </p>
                            </div>
                        </div>
                    </div>
                    <div class="header-right">
                        <!-- 로그인 전 -->
                        <div id="authButtons" class="auth-buttons">
                            <button id="loginBtn" class="btn-secondary">
                                <i class="fas fa-sign-in-alt mr-1"></i>
                                <span class="btn-text">로그인</span>
                            </button>
                            <button id="registerBtn" class="btn-primary">
                                <i class="fas fa-user-plus mr-1"></i>
                                <span class="btn-text">회원가입</span>
                            </button>
                        </div>
                        <!-- 로그인 후 -->
                        <div id="userInfo" class="user-info" style="display: none;">
                            <div class="user-name-display">
                                <i class="fas fa-user-circle mr-1" style="color: #7c3aed;"></i>
                                <span id="userName"></span>님
                            </div>
                            <div class="user-buttons">
                                <button id="mySajuBtn" class="btn-outline">
                                    <i class="fas fa-list mr-1"></i>
                                    <span class="btn-text">내 사주</span>
                                </button>
                                <button id="logoutBtn" class="btn-gray">
                                    <i class="fas fa-sign-out-alt mr-1"></i>
                                    <span class="btn-text">로그아웃</span>
                                </button>
                            </div>
                        </div>
                        <!-- 다시 사주보기 버튼 -->
                        <button id="showInputBtn" class="btn-show-input" style="display: none;">
                            <i class="fas fa-edit mr-2"></i>
                            <span class="btn-text">다시 사주보기</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- 히어로 섹션 -->
            <div class="card hero-section">
                <div class="hero-content">
                    <h2 class="hero-title">
                        🔮 AI 기반 정밀 사주 분석
                    </h2>
                    <p class="hero-subtitle">
                        전통 명리학과 현대 AI 기술의 만남<br>
                        당신의 운명을 8개의 심층 분석으로 풀어드립니다
                    </p>
                    <div class="hero-stats">
                        <div class="stat-item">
                            <i class="fas fa-user-check mr-2"></i>
                            <strong>1,000+</strong> 사용자
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-chart-line mr-2"></i>
                            <strong>8개</strong> 분석 탭
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-star mr-2"></i>
                            <strong>100%</strong> 무료
                        </div>
                    </div>
                </div>
            </div>


            <!-- 입력 폼 -->
            <div class="card" id="inputForm" style="border: 2px solid #7c3aed;">
                <div style="background: linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%); padding: 20px; margin: -24px -24px 24px -24px; border-radius: 12px 12px 0 0; border-bottom: 2px solid #e5e7eb;">
                    <h2 style="font-size: 24px; font-weight: 800; color: #1f2937; margin: 0;">
                        <i class="fas fa-user-edit mr-2" style="color: #7c3aed;"></i>
                        생년월일 정보 입력
                    </h2>
                    <p style="color: #6b7280; font-size: 14px; margin: 8px 0 0 0;">
                        정확한 정보를 입력하실수록 더 정밀한 분석 결과를 받으실 수 있습니다
                    </p>
                </div>
                
                <form id="sajuForm" class="space-y-4">
                    <!-- 이름 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-signature mr-1"></i> 이름
                        </label>
                        <input type="text" id="name" placeholder="이름을 입력하세요" 
                               class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                    </div>
                    
                    <!-- 성별 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-venus-mars mr-1"></i> 성별
                        </label>
                        <div class="flex gap-4">
                            <label class="flex items-center">
                                <input type="radio" name="gender" value="male" checked class="mr-2">
                                <span>남성 ♂</span>
                            </label>
                            <label class="flex items-center">
                                <input type="radio" name="gender" value="female" class="mr-2">
                                <span>여성 ♀</span>
                            </label>
                        </div>
                    </div>
                    
                    <!-- 달력 구분 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-calendar-alt mr-1"></i> 달력 구분
                        </label>
                        <div class="flex gap-4">
                            <label class="flex items-center">
                                <input type="radio" name="calendarType" value="solar" checked class="mr-2">
                                <span>양력 ☀️</span>
                            </label>
                            <label class="flex items-center">
                                <input type="radio" name="calendarType" value="lunar" class="mr-2">
                                <span>음력 🌙</span>
                            </label>
                        </div>
                    </div>
                    
                    <!-- 생년월일 -->
                    <div class="grid grid-cols-3 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">년</label>
                            <input type="number" id="year" placeholder="1990" min="1900" max="2100" required
                                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">월</label>
                            <input type="number" id="month" placeholder="1" min="1" max="12" required
                                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">일</label>
                            <input type="number" id="day" placeholder="1" min="1" max="31" required
                                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                        </div>
                    </div>
                    
                    <!-- 태어난 시간 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-clock mr-1"></i> 태어난 시간
                        </label>
                        <select id="timeType" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                            <option value="-1">모름</option>
                            <option value="0">자시 (23:30-01:30) 子時</option>
                            <option value="1">축시 (01:30-03:30) 丑時</option>
                            <option value="2">인시 (03:30-05:30) 寅時</option>
                            <option value="3">묘시 (05:30-07:30) 卯時</option>
                            <option value="4">진시 (07:30-09:30) 辰時</option>
                            <option value="5">사시 (09:30-11:30) 巳時</option>
                            <option value="6" selected>오시 (11:30-13:30) 午時</option>
                            <option value="7">미시 (13:30-15:30) 未時</option>
                            <option value="8">신시 (15:30-17:30) 申時</option>
                            <option value="9">유시 (17:30-19:30) 酉時</option>
                            <option value="10">술시 (19:30-21:30) 戌時</option>
                            <option value="11">해시 (21:30-23:30) 亥時</option>
                        </select>
                    </div>
                    
                    <!-- 제출 버튼 -->
                    <button type="submit" 
                            style="width: 100%; background: linear-gradient(135deg, #1a73e8 0%, #4285f4 100%); color: white; font-size: 18px; font-weight: 700; padding: 18px; border-radius: 28px; border: none; cursor: pointer; box-shadow: 0 6px 20px rgba(26, 115, 232, 0.4); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); position: relative; overflow: hidden;"
                            onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 28px rgba(26, 115, 232, 0.5)'; this.style.background='linear-gradient(135deg, #1557b0 0%, #1a73e8 100%)'" 
                            onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 6px 20px rgba(26, 115, 232, 0.4)'; this.style.background='linear-gradient(135deg, #1a73e8 0%, #4285f4 100%)'">
                        <i class="fas fa-sparkles mr-2"></i>
                        AI 종합 사주 풀이 보기
                        <i class="fas fa-arrow-right ml-2"></i>
                    </button>
                </form>
            </div>

            <!-- 결과 영역 -->
            <div id="resultArea" style="display: none;">
                <!-- 입력 정보 헤더 -->
                <div class="card" id="sajuInfoHeader" style="text-align: center; background: linear-gradient(135deg, #7c3aed 0%, #a855f7 100%); color: white;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div style="flex: 1;"></div>
                        <div style="flex: 2;">
                            <h2 class="text-2xl font-bold mb-2" id="sajuTitleText"></h2>
                            <p id="sajuSubtitleText" class="text-sm opacity-90"></p>
                        </div>
                        <div style="flex: 1; text-align: right;">
                            <button id="saveSajuBtn" onclick="window.saveSajuData()" style="display: none; background: white; color: #7c3aed; padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; box-shadow: 0 2px 4px rgba(0,0,0,0.1); transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                                <i class="fas fa-save mr-2"></i>
                                저장하기
                            </button>
                        </div>
                    </div>
                </div>

                <!-- 탭 네비게이션 -->
                <div class="tab-container">
                    <div class="tab-nav">
                        <button class="tab-btn active" data-tab="tab1">
                            <i class="fas fa-home"></i><br>사주원국
                        </button>
                        <button class="tab-btn" data-tab="tab2">
                            <i class="fas fa-user"></i><br>일주분석
                        </button>
                        <button class="tab-btn" data-tab="tab3">
                            <i class="fas fa-network-wired"></i><br>십성
                        </button>
                        <button class="tab-btn" data-tab="tab4">
                            <i class="fas fa-coins"></i><br>재물운
                        </button>
                        <button class="tab-btn" data-tab="tab5">
                            <i class="fas fa-heart"></i><br>애정운
                        </button>
                        <button class="tab-btn" data-tab="tab6">
                            <i class="fas fa-briefcase"></i><br>직업운
                        </button>
                        <button class="tab-btn" data-tab="tab7">
                            <i class="fas fa-heartbeat"></i><br>건강운
                        </button>
                        <button class="tab-btn" data-tab="tab8">
                            <i class="fas fa-calendar-check"></i><br>대운
                        </button>
                        <button class="tab-btn" data-tab="tab9">
                            <i class="fas fa-robot"></i><br>AI 사주
                        </button>
                    </div>
                    
                    <!-- 탭 컨텐츠 -->
                    <div id="tabContents">
                        <!-- 각 탭의 내용은 JavaScript로 동적 생성 -->
                    </div>
                </div>
            </div>

            <!-- 로딩 -->
            <div id="loading" class="card" style="display: none;">
                <div class="loading">
                    <div class="spinner"></div>
                    <p class="mt-4 text-gray-600">사주를 분석하고 있습니다...</p>
                </div>
            </div>
        </div>

        <script>
            // DOMContentLoaded 이벤트로 감싸서 모든 요소가 로드된 후 실행
            document.addEventListener('DOMContentLoaded', function() {
            console.log('DOMContentLoaded fired - initializing app');
            console.log('axios available:', typeof axios !== 'undefined');
            
            let analysisData = null;
            let currentUser = null;
            let authToken = null;

            // Axios 인터셉터 설정 - JWT 에러 자동 처리
            axios.interceptors.response.use(
                response => response,
                error => {
                    // JWT 인증 실패 시 자동 로그아웃
                    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
                        console.log('JWT verification failed - auto logout');
                        // 로컬 스토리지 클리어
                        localStorage.removeItem('authToken');
                        localStorage.removeItem('currentUser');
                        authToken = null;
                        currentUser = null;
                        updateAuthUI();
                        
                        // 사용자에게 알림
                        alert('로그인 세션이 만료되었거나 유효하지 않습니다. 다시 로그인해 주세요.');
                    }
                    return Promise.reject(error);
                }
            );

            // 로컬 스토리지에서 토큰 및 사용자 정보 불러오기
            function loadAuthState() {
                authToken = localStorage.getItem('authToken');
                const userStr = localStorage.getItem('currentUser');
                if (userStr) {
                    currentUser = JSON.parse(userStr);
                }
                updateAuthUI();
            }

            // 인증 UI 업데이트
            function updateAuthUI() {
                const authButtons = document.getElementById('authButtons');
                const userInfo = document.getElementById('userInfo');
                
                if (currentUser && authToken) {
                    authButtons.style.display = 'none';
                    userInfo.style.display = 'flex';
                    document.getElementById('userName').textContent = currentUser.name || currentUser.email;
                } else {
                    authButtons.style.display = 'flex';
                    userInfo.style.display = 'none';
                }
            }

            // 모달 열기/닫기
            document.getElementById('loginBtn').addEventListener('click', () => {
                console.log('Login button clicked');
                document.getElementById('loginModal').style.display = 'flex';
            });

            document.getElementById('registerBtn').addEventListener('click', () => {
                console.log('Register button clicked');
                document.getElementById('registerModal').style.display = 'flex';
            });

            document.getElementById('closeLoginModal').addEventListener('click', () => {
                document.getElementById('loginModal').style.display = 'none';
            });

            document.getElementById('closeRegisterModal').addEventListener('click', () => {
                document.getElementById('registerModal').style.display = 'none';
            });

            document.getElementById('closeMySajuModal').addEventListener('click', () => {
                document.getElementById('mySajuModal').style.display = 'none';
            });

            // 로그인 폼 제출
            document.getElementById('loginForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                console.log('Login form submitted');
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                const errorDiv = document.getElementById('loginError');
                
                console.log('Login attempt:', email);

                try {
                    const response = await axios.post('/api/auth/login', { email, password });
                    console.log('Login response:', response.data);
                    
                    if (response.data.success) {
                        authToken = response.data.token;
                        currentUser = response.data.user;
                        
                        localStorage.setItem('authToken', authToken);
                        localStorage.setItem('currentUser', JSON.stringify(currentUser));
                        
                        updateAuthUI();
                        document.getElementById('loginModal').style.display = 'none';
                        document.getElementById('loginForm').reset();
                        errorDiv.style.display = 'none';
                        
                        alert('환영합니다, ' + (currentUser.name || currentUser.email) + '님!');
                    }
                } catch (error) {
                    console.error('Login error:', error);
                    errorDiv.textContent = error.response?.data?.error || '로그인에 실패했습니다.';
                    errorDiv.style.display = 'block';
                }
            });

            // 회원가입 폼 제출
            document.getElementById('registerForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                console.log('Register form submitted');
                const name = document.getElementById('registerName').value;
                const email = document.getElementById('registerEmail').value;
                const password = document.getElementById('registerPassword').value;
                const errorDiv = document.getElementById('registerError');
                const successDiv = document.getElementById('registerSuccess');
                
                console.log('Register attempt:', email, name);

                try {
                    const response = await axios.post('/api/auth/register', { email, password, name });
                    console.log('Register response:', response.data);
                    
                    if (response.data.success) {
                        successDiv.textContent = '회원가입이 완료되었습니다! 로그인해주세요.';
                        successDiv.style.display = 'block';
                        errorDiv.style.display = 'none';
                        document.getElementById('registerForm').reset();
                        
                        setTimeout(() => {
                            document.getElementById('registerModal').style.display = 'none';
                            document.getElementById('loginModal').style.display = 'flex';
                            successDiv.style.display = 'none';
                        }, 2000);
                    }
                } catch (error) {
                    console.error('Register error:', error);
                    errorDiv.textContent = error.response?.data?.error || '회원가입에 실패했습니다.';
                    errorDiv.style.display = 'block';
                    successDiv.style.display = 'none';
                }
            });

            // 비밀번호 찾기 모달 열기/닫기
            document.getElementById('showForgotPasswordModal').addEventListener('click', () => {
                document.getElementById('loginModal').style.display = 'none';
                document.getElementById('forgotPasswordModal').style.display = 'flex';
            });

            document.getElementById('closeForgotPasswordModal').addEventListener('click', () => {
                document.getElementById('forgotPasswordModal').style.display = 'none';
                // 모든 폼 초기화
                document.getElementById('findEmailSubmit').reset();
                document.getElementById('requestResetCodeSubmit').reset();
                document.getElementById('resetPasswordSubmit').reset();
                document.getElementById('findEmailResult').style.display = 'none';
                document.getElementById('findEmailError').style.display = 'none';
                document.getElementById('resetPasswordSuccess').style.display = 'none';
                document.getElementById('resetPasswordError').style.display = 'none';
                document.getElementById('resetStep1').style.display = 'block';
                document.getElementById('resetStep2').style.display = 'none';
            });

            // 비밀번호 찾기 탭 전환
            document.getElementById('findEmailTab').addEventListener('click', function() {
                // 탭 활성화
                document.querySelectorAll('.forgot-tab').forEach(tab => {
                    tab.style.color = '#6b7280';
                    tab.style.borderBottom = '3px solid transparent';
                });
                this.style.color = '#7c3aed';
                this.style.borderBottom = '3px solid #7c3aed';
                
                // 컨텐츠 전환
                document.getElementById('findEmailForm').style.display = 'block';
                document.getElementById('resetPasswordForm').style.display = 'none';
            });

            document.getElementById('resetPasswordTab').addEventListener('click', function() {
                // 탭 활성화
                document.querySelectorAll('.forgot-tab').forEach(tab => {
                    tab.style.color = '#6b7280';
                    tab.style.borderBottom = '3px solid transparent';
                });
                this.style.color = '#7c3aed';
                this.style.borderBottom = '3px solid #7c3aed';
                
                // 컨텐츠 전환
                document.getElementById('findEmailForm').style.display = 'none';
                document.getElementById('resetPasswordForm').style.display = 'block';
            });

            // 이메일 찾기 (아직 구현되지 않음 - 추후 추가)
            document.getElementById('findEmailSubmit').addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = document.getElementById('findEmailName').value;
                const resultDiv = document.getElementById('findEmailResult');
                const errorDiv = document.getElementById('findEmailError');
                
                resultDiv.style.display = 'none';
                errorDiv.style.display = 'none';
                
                try {
                    // TODO: 서버에 이메일 찾기 API 구현 필요
                    errorDiv.textContent = '이메일 찾기 기능은 현재 준비 중입니다.';
                    errorDiv.style.display = 'block';
                } catch (error) {
                    errorDiv.textContent = '이메일 찾기에 실패했습니다.';
                    errorDiv.style.display = 'block';
                }
            });

            // 비밀번호 재설정 코드 요청
            let resetEmailForPassword = '';
            document.getElementById('requestResetCodeSubmit').addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('resetEmail').value;
                const errorDiv = document.getElementById('resetPasswordError');
                const successDiv = document.getElementById('resetPasswordSuccess');
                
                errorDiv.style.display = 'none';
                successDiv.style.display = 'none';
                
                try {
                    const response = await axios.post('/api/auth/request-reset', { email });
                    console.log('Request reset response:', response.data);
                    
                    if (response.data.success) {
                        resetEmailForPassword = email;
                        
                        // Step 2로 이동
                        document.getElementById('resetStep1').style.display = 'none';
                        document.getElementById('resetStep2').style.display = 'block';
                        
                        // 개발 환경에서 코드 표시
                        if (response.data.resetToken) {
                            const codeDisplay = document.getElementById('resetCodeDisplay');
                            codeDisplay.textContent = '개발용 인증 코드: ' + response.data.resetToken;
                            codeDisplay.style.display = 'block';
                        }
                        
                        successDiv.textContent = response.data.message;
                        successDiv.style.display = 'block';
                    }
                } catch (error) {
                    console.error('Request reset error:', error);
                    errorDiv.textContent = error.response?.data?.error || '인증 코드 발송에 실패했습니다.';
                    errorDiv.style.display = 'block';
                }
            });

            // Step 1로 돌아가기
            document.getElementById('backToStep1').addEventListener('click', () => {
                document.getElementById('resetStep1').style.display = 'block';
                document.getElementById('resetStep2').style.display = 'none';
                document.getElementById('resetPasswordSubmit').reset();
                document.getElementById('resetCodeDisplay').textContent = '';
                document.getElementById('resetPasswordSuccess').style.display = 'none';
                document.getElementById('resetPasswordError').style.display = 'none';
            });

            // 비밀번호 재설정 실행
            document.getElementById('resetPasswordSubmit').addEventListener('submit', async (e) => {
                e.preventDefault();
                const resetCode = document.getElementById('resetCode').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmPassword = document.getElementById('confirmPassword').value;
                const errorDiv = document.getElementById('resetPasswordError');
                const successDiv = document.getElementById('resetPasswordSuccess');
                
                errorDiv.style.display = 'none';
                successDiv.style.display = 'none';
                
                // 비밀번호 확인
                if (newPassword !== confirmPassword) {
                    errorDiv.textContent = '비밀번호가 일치하지 않습니다.';
                    errorDiv.style.display = 'block';
                    return;
                }
                
                try {
                    const response = await axios.post('/api/auth/reset-password', {
                        email: resetEmailForPassword,
                        resetToken: resetCode,
                        newPassword: newPassword
                    });
                    console.log('Reset password response:', response.data);
                    
                    if (response.data.success) {
                        successDiv.textContent = response.data.message + ' 로그인 페이지로 이동합니다.';
                        successDiv.style.display = 'block';
                        
                        // 폼 리셋
                        document.getElementById('resetPasswordSubmit').reset();
                        
                        // 2초 후 로그인 모달로 전환
                        setTimeout(() => {
                            document.getElementById('forgotPasswordModal').style.display = 'none';
                            document.getElementById('loginModal').style.display = 'flex';
                            document.getElementById('resetStep1').style.display = 'block';
                            document.getElementById('resetStep2').style.display = 'none';
                            successDiv.style.display = 'none';
                        }, 2000);
                    }
                } catch (error) {
                    console.error('Reset password error:', error);
                    errorDiv.textContent = error.response?.data?.error || '비밀번호 재설정에 실패했습니다.';
                    errorDiv.style.display = 'block';
                }
            });

            // 로그아웃
            document.getElementById('logoutBtn').addEventListener('click', () => {
                if (confirm('로그아웃하시겠습니까?')) {
                    authToken = null;
                    currentUser = null;
                    localStorage.removeItem('authToken');
                    localStorage.removeItem('currentUser');
                    updateAuthUI();
                    alert('로그아웃되었습니다.');
                }
            });

            // 내 사주 목록 보기
            document.getElementById('mySajuBtn').addEventListener('click', async () => {
                if (!authToken) {
                    alert('로그인이 필요합니다.');
                    return;
                }

                try {
                    const response = await axios.get('/api/saju/list', {
                        headers: { 'Authorization': 'Bearer ' + authToken }
                    });

                    const records = response.data.records;
                    const container = document.getElementById('sajuListContainer');
                    
                    if (records.length === 0) {
                        container.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 40px;">저장된 사주가 없습니다.</p>';
                    } else {
                        container.innerHTML = records.map(record => {
                            const recordId = record.id;
                            return '<div class="saju-record-card" data-id="' + recordId + '" style="border: 2px solid #e5e7eb; border-radius: 12px; padding: 16px; transition: all 0.2s; cursor: pointer;">' +
                                '<div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">' +
                                    '<h3 style="font-size: 18px; font-weight: bold; color: #1f2937;">' +
                                        '<i class="fas fa-user mr-2 text-purple-600"></i>' + record.name +
                                    '</h3>' +
                                    '<button class="delete-saju-btn" data-id="' + recordId + '"' + 
                                            ' style="background: #ef4444; color: white; padding: 4px 12px; border-radius: 6px; border: none; cursor: pointer; font-size: 12px;">' +
                                        '<i class="fas fa-trash mr-1"></i>삭제' +
                                    '</button>' +
                                '</div>' +
                                '<div style="color: #6b7280; font-size: 14px;">' +
                                    '<div><i class="fas fa-calendar mr-1"></i>' + record.birth_year + '년 ' + record.birth_month + '월 ' + record.birth_day + '일</div>' +
                                    '<div><i class="fas fa-venus-mars mr-1"></i>' + (record.gender === 'male' ? '남성' : '여성') + ' | ' +
                                         '<i class="fas fa-clock mr-1"></i>' + new Date(record.created_at).toLocaleDateString('ko-KR') + '</div>' +
                                '</div>' +
                            '</div>';
                        }).join('');
                        
                        // 이벤트 리스너를 동적으로 추가
                        setTimeout(() => {
                            document.querySelectorAll('.saju-record-card').forEach(card => {
                                const id = parseInt(card.getAttribute('data-id'));
                                
                                // 카드 클릭 이벤트
                                card.addEventListener('click', () => window.loadSajuRecord(id));
                                
                                // 호버 효과
                                card.addEventListener('mouseenter', function() {
                                    this.style.borderColor = '#7c3aed';
                                    this.style.boxShadow = '0 4px 6px rgba(124, 58, 237, 0.1)';
                                });
                                card.addEventListener('mouseleave', function() {
                                    this.style.borderColor = '#e5e7eb';
                                    this.style.boxShadow = 'none';
                                });
                                
                                // 삭제 버튼 클릭 이벤트
                                const deleteBtn = card.querySelector('.delete-saju-btn');
                                if (deleteBtn) {
                                    deleteBtn.addEventListener('click', (e) => {
                                        e.stopPropagation();
                                        window.deleteSajuRecord(id);
                                    });
                                }
                            });
                        }, 0);
                    }

                    document.getElementById('mySajuModal').style.display = 'flex';
                } catch (error) {
                    console.error('Error loading saju list:', error);
                    alert('사주 목록을 불러오는데 실패했습니다.');
                }
            });

            // 사주 기록 불러오기 (전역 함수로 등록)
            window.loadSajuRecord = async function(id) {
                try {
                    const response = await axios.get('/api/saju/' + id, {
                        headers: { 'Authorization': 'Bearer ' + authToken }
                    });

                    const record = response.data.record;
                    analysisData = record.saju_data;
                    
                    renderResults();
                    
                    document.getElementById('mySajuModal').style.display = 'none';
                    document.getElementById('inputForm').style.display = 'none';
                    document.getElementById('resultArea').style.display = 'block';
                    document.getElementById('showInputBtn').style.display = 'block';
                    document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth' });
                } catch (error) {
                    console.error('Error loading saju record:', error);
                    alert('사주 기록을 불러오는데 실패했습니다.');
                }
            };

            // 사주 기록 삭제 (전역 함수로 등록)
            window.deleteSajuRecord = async function(id) {
                if (!confirm('이 사주 기록을 삭제하시겠습니까?')) {
                    return;
                }

                try {
                    await axios.delete('/api/saju/' + id, {
                        headers: { 'Authorization': 'Bearer ' + authToken }
                    });

                    alert('삭제되었습니다.');
                    document.getElementById('mySajuBtn').click(); // 목록 새로고침
                } catch (error) {
                    console.error('Error deleting saju record:', error);
                    alert('삭제에 실패했습니다.');
                }
            };

            // 페이지 로드 시 인증 상태 확인
            loadAuthState();

            // 폼 제출
            document.getElementById('sajuForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const formData = {
                    name: document.getElementById('name').value,
                    gender: document.querySelector('input[name="gender"]:checked').value,
                    calendarType: document.querySelector('input[name="calendarType"]:checked').value,
                    year: parseInt(document.getElementById('year').value),
                    month: parseInt(document.getElementById('month').value),
                    day: parseInt(document.getElementById('day').value),
                    timeType: parseInt(document.getElementById('timeType').value),
                    isLeapMonth: false
                };
                
                document.getElementById('loading').style.display = 'block';
                document.getElementById('inputForm').style.display = 'none';
                
                try {
                    console.log('[사주 계산] API 요청 시작', formData);
                    const response = await axios.post('/api/calculate', formData);
                    console.log('[사주 계산] API 응답 받음', response.data.success);
                    
                    analysisData = response.data.data;
                    console.log('[사주 계산] analysisData 설정 완료', analysisData ? '데이터 있음' : '데이터 없음');
                    
                    // AI 채팅을 위한 사주 데이터 저장
                    window.currentSajuData = {
                        name: formData.name,
                        gender: formData.gender,
                        year: formData.year,
                        month: formData.month,
                        day: formData.day,
                        hour: formData.timeType,
                        saju: analysisData.saju
                    };
                    
                    if (!analysisData) {
                        throw new Error('응답에 데이터가 없습니다');
                    }
                    
                    console.log('[사주 계산] renderResults 호출');
                    renderResults();
                    console.log('[사주 계산] renderResults 완료');
                    
                    document.getElementById('loading').style.display = 'none';
                    document.getElementById('resultArea').style.display = 'block';
                    document.getElementById('showInputBtn').style.display = 'block';
                    
                    // 로그인 상태면 저장 버튼 표시
                    if (authToken && currentUser) {
                        document.getElementById('saveSajuBtn').style.display = 'block';
                    }
                    
                    console.log('[사주 계산] 결과 화면 표시 완료');
                    
                    // 스크롤
                    document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth' });
                } catch (error) {
                    console.error('[사주 계산] 에러 발생:', error);
                    alert('사주 계산 중 오류가 발생했습니다: ' + (error.message || error));
                    document.getElementById('loading').style.display = 'none';
                    document.getElementById('inputForm').style.display = 'block';
                }
            });

            // 사주 저장 - 전역 함수로 대체 (window.saveSajuData)
            // document.getElementById('saveSajuBtn').addEventListener('click', ...) - 제거됨

            // "다시 사주보기" 버튼 클릭
            document.getElementById('showInputBtn').addEventListener('click', () => {
                document.getElementById('resultArea').style.display = 'none';
                document.getElementById('inputForm').style.display = 'block';
                document.getElementById('showInputBtn').style.display = 'none';
                
                // 입력 폼으로 스크롤
                document.getElementById('inputForm').scrollIntoView({ behavior: 'smooth' });
            });

            // 탭 전환
            document.addEventListener('click', (e) => {
                if (e.target.classList.contains('tab-btn') || e.target.parentElement.classList.contains('tab-btn')) {
                    const btn = e.target.classList.contains('tab-btn') ? e.target : e.target.parentElement;
                    const tabId = btn.dataset.tab;
                    
                    // 모든 탭 버튼 비활성화
                    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    
                    // 모든 탭 컨텐츠 숨기기
                    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
                    document.getElementById(tabId).classList.add('active');
                }
            });

            // 사주 제목 업데이트
            function updateSajuTitle() {
                const personalInfo = analysisData.personalInfo;
                const saju = analysisData.saju;
                
                // 사주 팔자 텍스트
                const sajuText = saju.year + ' ' + saju.month + ' ' + saju.day + ' ' + (saju.hour || '??');
                
                // 이름 표시 (있으면)
                const nameText = personalInfo.name ? personalInfo.name + '님의 사주' : '나의 사주';
                
                // 제목 업데이트
                document.getElementById('sajuTitleText').textContent = nameText + ': ' + sajuText;
                
                // 부제 업데이트
                const genderText = personalInfo.gender === 'male' ? '남성 ♂' : '여성 ♀';
                const calendarText = personalInfo.inputCalendarType === 'solar' ? '양력' : '음력';
                const dateText = personalInfo.inputDate.year + '년 ' + personalInfo.inputDate.month + '월 ' + personalInfo.inputDate.day + '일';
                const timeText = personalInfo.inputDate.hour === -1 ? '시간 모름' : personalInfo.inputDate.timeBranch;
                
                document.getElementById('sajuSubtitleText').textContent = 
                    genderText + ' | ' + calendarText + ' ' + dateText + ' ' + timeText;
            }

            // 결과 렌더링
            function renderResults() {
                console.log('[renderResults] 렌더링 시작');
                console.log('[renderResults] analysisData:', analysisData ? '존재' : '없음');
                
                try {
                    // 제목 업데이트
                    console.log('[renderResults] 제목 업데이트 시작');
                    updateSajuTitle();
                    console.log('[renderResults] 제목 업데이트 완료');
                    
                    const container = document.getElementById('tabContents');
                    if (!container) {
                        console.error('[renderResults] ERROR: tabContents 엘리먼트를 찾을 수 없습니다!');
                        return;
                    }
                    console.log('[renderResults] 컨테이너 찾음:', container);
                    container.innerHTML = '';
                    
                    // 각 탭을 개별적으로 try-catch로 감싸서 에러 위치 파악
                    try {
                        console.log('[renderResults] Tab1 렌더링 시작');
                        container.innerHTML += renderTab1();
                        console.log('[renderResults] Tab1 완료');
                    } catch (e1) {
                        console.error('[renderResults] Tab1 에러:', e1);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab1 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab2 렌더링 시작');
                        container.innerHTML += renderTab2();
                        console.log('[renderResults] Tab2 완료');
                    } catch (e2) {
                        console.error('[renderResults] Tab2 에러:', e2);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab2 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab3 렌더링 시작');
                        container.innerHTML += renderTab3();
                        console.log('[renderResults] Tab3 완료');
                    } catch (e3) {
                        console.error('[renderResults] Tab3 에러:', e3);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab3 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab4 렌더링 시작');
                        container.innerHTML += renderTab4();
                        console.log('[renderResults] Tab4 완료');
                    } catch (e4) {
                        console.error('[renderResults] Tab4 에러:', e4);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab4 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab5 렌더링 시작');
                        container.innerHTML += renderTab5();
                        console.log('[renderResults] Tab5 완료');
                    } catch (e5) {
                        console.error('[renderResults] Tab5 에러:', e5);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab5 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab6 렌더링 시작');
                        container.innerHTML += renderTab6();
                        console.log('[renderResults] Tab6 완료');
                    } catch (e6) {
                        console.error('[renderResults] Tab6 에러:', e6);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab6 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab7 렌더링 시작');
                        container.innerHTML += renderTab7();
                        console.log('[renderResults] Tab7 완료');
                    } catch (e7) {
                        console.error('[renderResults] Tab7 에러:', e7);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab7 렌더링 실패</p></div>';
                    }
                    
                    try {
                        console.log('[renderResults] Tab8 렌더링 시작');
                        container.innerHTML += renderTab8();
                        console.log('[renderResults] Tab8 완료');
                    } catch (e8) {
                        console.error('[renderResults] Tab8 에러:', e8);
                        container.innerHTML += '<div class="tab-content"><p style="color: red;">Tab8 렌더링 실패</p></div>';
                    }
                    
                    console.log('[renderResults] 모든 탭 렌더링 완료!');
                } catch (error) {
                    console.error('[renderResults] 렌더링 중 치명적 에러 발생:', error);
                    console.error('[renderResults] 에러 스택:', error.stack);
                    throw error;
                }
            }

            // HTML 이스케이프 함수 (템플릿 리터럴 내부에서 안전하게 텍스트 사용)
            function escapeHtml(text) {
                if (!text) return '';
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }

            // 오행 색상 클래스 가져오기
            function getElementClass(char) {
                const elements = {
                    // 한글 천간
                    '갑': 'wood', '을': 'wood',
                    '병': 'fire', '정': 'fire',
                    '무': 'earth', '기': 'earth',
                    '경': 'metal', '신': 'metal',
                    '임': 'water', '계': 'water',
                    // 한글 지지
                    '자': 'water', '축': 'earth', '인': 'wood', '묘': 'wood',
                    '진': 'earth', '사': 'fire', '오': 'fire', '미': 'earth',
                    '술': 'earth', '해': 'water',
                    // 한자 천간
                    '甲': 'wood', '乙': 'wood',
                    '丙': 'fire', '丁': 'fire',
                    '戊': 'earth', '己': 'earth',
                    '庚': 'metal', '辛': 'metal',
                    '壬': 'water', '癸': 'water',
                    // 한자 지지
                    '子': 'water', '丑': 'earth', '寅': 'wood', '卯': 'wood',
                    '辰': 'earth', '巳': 'fire', '午': 'fire', '未': 'earth',
                    '申': 'metal', '酉': 'metal', '戌': 'earth', '亥': 'water'
                };
                return 'element-' + (elements[char] || 'wood');
            }
            
            // 오행 기호 가져오기 (+양, -음)
            function getElementSymbol(char) {
                const yinYang = {
                    // 한글 천간
                    '갑': '+목', '을': '-목',
                    '병': '+화', '정': '-화',
                    '무': '+토', '기': '-토',
                    '경': '+금', '신': '-금',
                    '임': '+수', '계': '-수',
                    // 한글 지지
                    '자': '+수', '축': '-토', '인': '+목', '묘': '-목',
                    '진': '+토', '사': '+화', '오': '-화', '미': '-토',
                    '술': '+토', '해': '-수',
                    // 한자 천간
                    '甲': '+목', '乙': '-목',
                    '丙': '+화', '丁': '-화',
                    '戊': '+토', '己': '-토',
                    '庚': '+금', '辛': '-금',
                    '壬': '+수', '癸': '-수',
                    // 한자 지지
                    '子': '+수', '丑': '-토', '寅': '+목', '卯': '-목',
                    '辰': '+토', '巳': '+화', '午': '-화', '未': '-토',
                    '申': '+금', '酉': '-금', '戌': '+토', '亥': '-수'
                };
                return yinYang[char] || '';
            }
            
            // 한자 → 한글 변환
            function toHangul(char) {
                const hanjaToHangul = {
                    // 천간
                    '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무',
                    '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계',
                    // 지지
                    '子': '자', '丑': '축', '寅': '인', '卯': '묘',
                    '辰': '진', '巳': '사', '午': '오', '未': '미',
                    '申': '신', '酉': '유', '戌': '술', '亥': '해'
                };
                return hanjaToHangul[char] || char;
            }
            
            // 사주 표시 (한자 + 한글)
            function formatSaju(hanja) {
                if (!hanja || hanja === '?' || hanja === '시간모름') {
                    return hanja || '?';
                }
                const hangul = Array.from(hanja).map(c => toHangul(c)).join('');
                return hanja + '<br><span style="font-size: 14px; color: #6b7280;">(' + hangul + ')</span>';
            }
            
            // 지장간 표시 (한자 + 한글)
            function formatHiddenStems(stems) {
                if (!stems || stems.length === 0) return '-';
                const formatted = stems.map(stem => {
                    const hangul = toHangul(stem);
                    return stem + '<span style="font-size: 11px; color: #9ca3af;">(' + hangul + ')</span>';
                }).join(' ');
                return formatted;
            }
            
            // 12운성 표시 (한자 + 한글)
            function formatTwelveFortune(fortune) {
                if (!fortune || fortune === '-') return '-';
                
                const fortuneMap = {
                    '长生': '장생', '沐浴': '목욕', '冠带': '관대', '临官': '임관',
                    '帝旺': '제왕', '衰': '쇠', '病': '병', '死': '사',
                    '墓': '묘', '绝': '절', '胎': '태', '养': '양'
                };
                
                const hangul = fortuneMap[fortune] || fortune;
                if (fortune === hangul) return fortune; // 이미 한글인 경우
                return fortune + '<br><span style="font-size: 11px; color: #9ca3af;">(' + hangul + ')</span>';
            }
            
            // 12신살 표시 (한자 없이 한글만)
            function formatTwelveSpirit(spirit) {
                return spirit || '-';
            }
            
            // 십성 색상 가져오기
            function getTenGodColor(tenGod) {
                const colors = {
                    '비견': '#3B82F6',
                    '겁재': '#EF4444',
                    '식신': '#10B981',
                    '상관': '#F59E0B',
                    '편재': '#8B5CF6',
                    '정재': '#EC4899',
                    '편관': '#DC2626',
                    '정관': '#7C3AED',
                    '편인': '#6366F1',
                    '정인': '#06B6D4',
                    '일주': '#374151',
                    '일지': '#374151'
                };
                const godName = tenGod.replace(/\(.*\)/, '').trim();
                return colors[godName] || '#6b7280';
            }
            
            // 십성 한자 포함 표시
            function formatTenGod(tenGod) {
                // 괄호 제거하고 한자를 위첨자로 표시
                const match = tenGod.match(/^(.+)\((.+)\)$/);
                if (match) {
                    return match[1] + match[2];
                }
                return tenGod;
            }
            
            // 오행 도넛 차트 생성
            function createElementChart() {
                const elements = analysisData.elements.elements;
                const ctx = document.getElementById('elementChart');
                if (!ctx) return;
                
                // 가장 강한 오행 찾기
                const maxElement = analysisData.elements.strongestElement;
                
                new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: ['목(木)', '화(火)', '토(土)', '금(金)', '수(水)'],
                        datasets: [{
                            data: [elements['목'], elements['화'], elements['토'], elements['금'], elements['수']],
                            backgroundColor: ['#5F9EA0', '#E57373', '#FFCA28', '#90A4AE', '#424242'],
                            borderWidth: 2,
                            borderColor: '#ffffff'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                callbacks: {
                                    label: function(context) {
                                        return context.label + ': ' + context.parsed + '개';
                                    }
                                }
                            }
                        },
                        cutout: '65%'
                    },
                    plugins: [{
                        id: 'centerText',
                        beforeDraw: function(chart) {
                            const width = chart.width;
                            const height = chart.height;
                            const ctx = chart.ctx;
                            ctx.restore();
                            const fontSize = (height / 120).toFixed(2);
                            ctx.font = 'bold ' + fontSize + 'em sans-serif';
                            ctx.textBaseline = 'middle';
                            ctx.fillStyle = '#374151';
                            const text = maxElement;
                            const textX = Math.round((width - ctx.measureText(text).width) / 2);
                            const textY = height / 2;
                            ctx.fillText(text, textX, textY);
                            ctx.save();
                        }
                    }]
                });
            }
            
            // 십성 도넛 차트 & 테이블 생성
            function createTenGodsChart() {
                const tenGods = analysisData.tenGods;
                const tenGodsCount = {};
                const tenGodsHanja = {}; // 한자 저장
                
                // 십성 카운트 (일주 천간만 제외, 일주 지지는 포함)
                [tenGods.year, tenGods.month, tenGods.day, tenGods.hour].forEach(pillar => {
                    const stemGodFull = pillar.stem.trim();
                    const branchGodFull = pillar.branch.trim();
                    const stemGod = stemGodFull.replace(/\(.*\)/, '').trim();
                    const branchGod = branchGodFull.replace(/\(.*\)/, '').trim();
                    
                    // 천간: 일주만 제외
                    if (stemGod && stemGod !== '일주' && stemGod !== '-') {
                        tenGodsCount[stemGod] = (tenGodsCount[stemGod] || 0) + 1;
                        tenGodsHanja[stemGod] = stemGodFull; // 한자 포함 버전 저장
                    }
                    
                    // 지지: 모두 포함 (일지도 십성으로 계산)
                    if (branchGod && branchGod !== '-') {
                        tenGodsCount[branchGod] = (tenGodsCount[branchGod] || 0) + 1;
                        tenGodsHanja[branchGod] = branchGodFull; // 한자 포함 버전 저장
                    }
                });
                
                const tenGodsList = Object.entries(tenGodsCount).sort((a, b) => b[1] - a[1]);
                const total = tenGodsList.reduce((sum, [_, count]) => sum + count, 0);
                
                // 가장 많은 십성
                const maxTenGod = tenGodsList[0] ? tenGodsList[0][0] : '겁재';
                
                // 차트 생성
                const ctx = document.getElementById('tenGodsChart');
                if (ctx && tenGodsList.length > 0) {
                    new Chart(ctx, {
                        type: 'doughnut',
                        data: {
                            labels: tenGodsList.map(([name]) => name),
                            datasets: [{
                                data: tenGodsList.map(([_, count]) => count),
                                backgroundColor: ['#37474F', '#546E7A', '#607D8B', '#78909C', '#90A4AE', '#B0BEC5'],
                                borderWidth: 2,
                                borderColor: '#ffffff'
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: true,
                            plugins: {
                                legend: { display: false },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                                            return context.label + ': ' + percentage + '%';
                                        }
                                    }
                                }
                            },
                            cutout: '65%'
                        },
                        plugins: [{
                            id: 'centerText',
                            beforeDraw: function(chart) {
                                const width = chart.width;
                                const height = chart.height;
                                const ctx = chart.ctx;
                                ctx.restore();
                                const fontSize = (height / 120).toFixed(2);
                                ctx.font = 'bold ' + fontSize + 'em sans-serif';
                                ctx.textBaseline = 'middle';
                                ctx.fillStyle = '#374151';
                                const text = maxTenGod;
                                const textX = Math.round((width - ctx.measureText(text).width) / 2);
                                const textY = height / 2;
                                ctx.fillText(text, textX, textY);
                                ctx.save();
                            }
                        }]
                    });
                }
                
                // 테이블 생성 (한자 포함)
                const tbody = document.getElementById('tenGodsTableBody');
                if (tbody && tenGodsList.length > 0) {
                    tbody.innerHTML = tenGodsList.map(([name, count], idx) => {
                        const percentage = ((count / total) * 100).toFixed(1);
                        const borderStyle = idx < tenGodsList.length - 1 ? 'border-bottom: 1px solid #d1d5db;' : '';
                        const displayName = tenGodsHanja[name] || name; // 한자 포함 버전 사용
                        return '<tr style="' + borderStyle + '">' +
                            '<td style="padding: 10px; font-size: 14px; font-weight: 600;">' + displayName + '</td>' +
                            '<td style="padding: 10px; text-align: right; font-size: 14px;">' + percentage + '%</td>' +
                            '</tr>';
                    }).join('');
                } else if (tbody) {
                    tbody.innerHTML = '<tr><td colspan="2" style="padding: 10px; text-align: center; color: #9ca3af;">데이터 없음</td></tr>';
                }
            }


            // 제1장: 사주원국
            function renderTab1() {
                const saju = analysisData.saju;
                const personalInfo = analysisData.personalInfo;
                const elements = analysisData.elements.elements;
                
                return \`
                    <div id="tab1" class="tab-content active">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-id-card mr-2"></i>
                                나의 사주 팔자
                            </h2>
                            
                            <!-- 개인 정보 -->
                            <div class="info-box">
                                <div class="grid-2">
                                    <div>
                                        <strong>이름:</strong> \${personalInfo.name || '미입력'}
                                    </div>
                                    <div>
                                        <strong>성별:</strong> \${personalInfo.gender === 'male' ? '남성 ♂' : '여성 ♀'}
                                    </div>
                                </div>
                                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                                    \${personalInfo.inputCalendarType === 'lunar' ? \`
                                        <div style="margin-bottom: 8px;">
                                            <strong>🌙 음력 (입력):</strong> \${personalInfo.inputDate.year}년 \${personalInfo.inputDate.month}월 \${personalInfo.inputDate.day}일\${personalInfo.inputDate.isLeapMonth ? ' (윤달)' : ''}
                                            <span style="margin-left: 12px;">
                                                <strong>🕐 시간:</strong> \${personalInfo.inputDate.hour === -1 ? '모름' : personalInfo.inputDate.hour + '시 (' + personalInfo.inputDate.timeBranch + ')'}
                                            </span>
                                        </div>
                                        <div>
                                            <strong>📅 양력 (변환):</strong> \${personalInfo.solarDate.year}년 \${personalInfo.solarDate.month}월 \${personalInfo.solarDate.day}일
                                            <span style="margin-left: 12px;">
                                                <strong>🕐 시간:</strong> \${personalInfo.solarDate.hour === -1 ? '모름' : personalInfo.solarDate.hour + '시 (' + personalInfo.solarDate.timeBranch + ')'}
                                            </span>
                                        </div>
                                    \` : \`
                                        <div style="margin-bottom: 8px;">
                                            <strong>📅 양력 (입력):</strong> \${personalInfo.solarDate.year}년 \${personalInfo.solarDate.month}월 \${personalInfo.solarDate.day}일
                                            <span style="margin-left: 12px;">
                                                <strong>🕐 시간:</strong> \${personalInfo.solarDate.hour === -1 ? '모름' : personalInfo.solarDate.hour + '시 (' + personalInfo.solarDate.timeBranch + ')'}
                                            </span>
                                        </div>
                                        <div>
                                            <strong>🌙 음력 (변환):</strong> \${personalInfo.lunarDate ? 
                                                personalInfo.lunarDate.year + '년 ' + 
                                                personalInfo.lunarDate.month + '월 ' + 
                                                personalInfo.lunarDate.day + '일' + 
                                                (personalInfo.lunarDate.isLeapMonth ? ' (윤달)' : '') : 
                                                '정보 없음'}
                                            <span style="margin-left: 12px;">
                                                <strong>🕐 시간:</strong> \${personalInfo.lunarDate && personalInfo.lunarDate.hour !== undefined && personalInfo.lunarDate.hour !== -1 ? personalInfo.lunarDate.hour + '시 (' + personalInfo.lunarDate.timeBranch + ')' : '모름'}
                                            </span>
                                        </div>
                                    \`}
                                </div>
                            </div>
                            
                            <!-- 사주팔자 테이블 -->
                            <div class="sub-section">
                                <table class="saju-detail-table" style="width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid #d1d5db; border-radius: 8px; overflow: hidden; margin: 20px 0;">
                                    <thead>
                                        <tr style="background: #f9fafb;">
                                            <th style="padding: 8px; border: 1px solid #d1d5db; font-size: 13px;"></th>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; font-size: 13px;">생시</th>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; font-size: 13px;">생일</th>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; font-size: 13px;">생월</th>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; font-size: 13px;">생년</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <!-- 천간 행 -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">천간</th>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.hourStem)}">
                                                    \${formatSaju(saju.hourStem)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.hourStem)}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.dayStem)}">
                                                    \${formatSaju(saju.dayStem)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.dayStem)}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.monthStem)}">
                                                    \${formatSaju(saju.monthStem)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.monthStem)}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.yearStem)}">
                                                    \${formatSaju(saju.yearStem)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.yearStem)}</div>
                                            </td>
                                        </tr>
                                        <!-- 십성 행 (천간) -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">십성</th>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.hour.stem)}
                                            </td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; background: #fef3c7; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.day.stem)}
                                            </td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.month.stem)}
                                            </td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.year.stem)}
                                            </td>
                                        </tr>
                                        <!-- 지지 행 -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">지지</th>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.hourBranch)}">
                                                    \${formatSaju(saju.hourBranch)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.hourBranch)}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.dayBranch)}">
                                                    \${formatSaju(saju.dayBranch)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.dayBranch)}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.monthBranch)}">
                                                    \${formatSaju(saju.monthBranch)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.monthBranch)}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center;">
                                                <div style="font-size: 28px; font-weight: bold; line-height: 1.2;" class="\${getElementClass(saju.yearBranch)}">
                                                    \${formatSaju(saju.yearBranch)}
                                                </div>
                                                <div style="font-size: 11px; color: #9ca3af; margin-top: 4px;">\${getElementSymbol(saju.yearBranch)}</div>
                                            </td>
                                        </tr>
                                        <!-- 십성 행 (지지) -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">십성</th>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.hour.branch)}
                                            </td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; background: #fef3c7; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.day.branch)}
                                            </td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.month.branch)}
                                            </td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; font-weight: 600; color: #4b5563;">
                                                \${formatTenGod(analysisData.tenGods.year.branch)}
                                            </td>
                                        </tr>
                                        <!-- 지장간 행 -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">지장간</th>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; line-height: 1.4;">\${formatHiddenStems(analysisData.hiddenStems.hour)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; background: #fef3c7; line-height: 1.4;">\${formatHiddenStems(analysisData.hiddenStems.day)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; line-height: 1.4;">\${formatHiddenStems(analysisData.hiddenStems.month)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; line-height: 1.4;">\${formatHiddenStems(analysisData.hiddenStems.year)}</td>
                                        </tr>
                                        <!-- 12운성 행 -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">12운성</th>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; line-height: 1.4;">\${formatTwelveFortune(analysisData.twelveFortunes.hour)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; background: #fef3c7; line-height: 1.4;">\${formatTwelveFortune(analysisData.twelveFortunes.day)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; line-height: 1.4;">\${formatTwelveFortune(analysisData.twelveFortunes.month)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; line-height: 1.4;">\${formatTwelveFortune(analysisData.twelveFortunes.year)}</td>
                                        </tr>
                                        <!-- 12신살 행 -->
                                        <tr>
                                            <th style="padding: 8px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">12신살</th>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px;">\${formatTwelveSpirit(analysisData.twelveSpirits.hour)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px; background: #fef3c7;">\${formatTwelveSpirit(analysisData.twelveSpirits.day)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px;">\${formatTwelveSpirit(analysisData.twelveSpirits.month)}</td>
                                            <td style="padding: 8px; border: 1px solid #d1d5db; text-align: center; font-size: 13px;">\${formatTwelveSpirit(analysisData.twelveSpirits.year)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            
                            <!-- 대운 정보 -->
                            <div class="sub-section">
                                <h3 class="sub-title">
                                    <i class="fas fa-calendar-alt mr-2"></i>
                                    대운 (大運)
                                </h3>
                                \${analysisData.daeun && analysisData.daeun.pillars && analysisData.daeun.pillars.length > 0 ? \`
                                    <div class="info-box" style="margin-bottom: 16px;">
                                        <div class="grid-2">
                                            <div>
                                                <strong>대운 방향:</strong> \${analysisData.daeun.direction || '-'}
                                            </div>
                                            <div>
                                                <strong>대운 시작:</strong> \${analysisData.daeun.startAge || '-'}세
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- 대운 목록 -->
                                    <div style="overflow-x: auto;">
                                        <table style="width: 100%; border-collapse: collapse; border: 1px solid #d1d5db; border-radius: 8px; overflow: hidden;">
                                            <thead>
                                                <tr style="background: #f9fafb;">
                                                    <th style="padding: 10px; border: 1px solid #d1d5db; font-size: 13px; text-align: center;">대운</th>
                                                    <th style="padding: 10px; border: 1px solid #d1d5db; font-size: 13px; text-align: center;">시작 나이</th>
                                                    <th style="padding: 10px; border: 1px solid #d1d5db; font-size: 13px; text-align: center;">종료 나이</th>
                                                    <th style="padding: 10px; border: 1px solid #d1d5db; font-size: 13px; text-align: center;">천간</th>
                                                    <th style="padding: 10px; border: 1px solid #d1d5db; font-size: 13px; text-align: center;">지지</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                \${analysisData.daeun.pillars.map((daeun, idx) => {
                                                    const currentYear = new Date().getFullYear();
                                                    const birthYear = analysisData.personalInfo.solarDate.year;
                                                    const currentAge = currentYear - birthYear + 1;
                                                    const endAge = idx < analysisData.daeun.pillars.length - 1 ? analysisData.daeun.pillars[idx + 1].age - 1 : daeun.age + 9;
                                                    const isCurrent = currentAge >= daeun.age && currentAge <= endAge;
                                                    const bgStyle = isCurrent ? 'background: #fef3c7;' : '';
                                                    return '<tr style="' + bgStyle + '">' +
                                                        '<td style="padding: 10px; border: 1px solid #d1d5db; text-align: center; font-weight: ' + (isCurrent ? '700' : '400') + ';">' + daeun.pillar + '</td>' +
                                                        '<td style="padding: 10px; border: 1px solid #d1d5db; text-align: center;">' + daeun.age + '세</td>' +
                                                        '<td style="padding: 10px; border: 1px solid #d1d5db; text-align: center;">' + endAge + '세</td>' +
                                                        '<td style="padding: 10px; border: 1px solid #d1d5db; text-align: center;">' +
                                                            '<span class="' + getElementClass(daeun.stem) + '" style="font-weight: 600;">' + daeun.stem + '</span>' +
                                                            '<span style="font-size: 11px; color: #9ca3af; margin-left: 4px;">' + getElementSymbol(daeun.stem) + '</span>' +
                                                        '</td>' +
                                                        '<td style="padding: 10px; border: 1px solid #d1d5db; text-align: center;">' +
                                                            '<span class="' + getElementClass(daeun.branch) + '" style="font-weight: 600;">' + daeun.branch + '</span>' +
                                                            '<span style="font-size: 11px; color: #9ca3af; margin-left: 4px;">' + getElementSymbol(daeun.branch) + '</span>' +
                                                        '</td>' +
                                                    '</tr>';
                                                }).join('')}
                                            </tbody>
                                        </table>
                                    </div>
                                \` : '<p style="text-align: center; color: #9ca3af; padding: 20px;">대운 정보를 계산하려면 출생 시간을 입력해주세요.</p>'}
                            </div>
                            
                            <!-- 명리학적 분석 섹션 -->
                            <div class="sub-section" style="margin-top: 32px;">
                                <h3 class="sub-title" style="font-size: 20px; font-weight: 700; margin-bottom: 20px;">
                                    <i class="fas fa-book mr-2"></i>
                                    1. 명리학적 분석: "나무는 많으나 땅이 부족한 형국"
                                </h3>
                                
                                <!-- 군비쟁재 -->
                                <div class="info-box" style="margin-bottom: 16px; border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white);">
                                    <div style="margin-bottom: 12px;">
                                        <strong style="font-size: 16px; color: #7c3aed; display: block; margin-bottom: 8px;">
                                            • 군비쟁재(群比爭財):
                                        </strong>
                                        <p style="line-height: 1.8; color: #374151;">
                                            하영님 님은 큰 나무(木)가 5개나 되는데, 그 나무들이 뿌리 내릴 땅(土, 부동산)은 상대적으로 부족합니다. 
                                            이는 <strong style="color: #7c3aed;">"땅 하나를 두고 여러 사람이 달려드는 형국"</strong>이라, 
                                            과거에 부동산이나 큰돈을 두고 동업자나 주변인과 시비(관제)가 불렀던 것도 이 때문입니다.
                                        </p>
                                    </div>
                                </div>
                                
                                <!-- 토의 의미 -->
                                <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white);">
                                    <div>
                                        <strong style="font-size: 16px; color: #34a853; display: block; margin-bottom: 8px;">
                                            • 토(土)의 의미:
                                        </strong>
                                        <p style="line-height: 1.8; color: #374151;">
                                            하영님 님께 부동산은 <strong style="color: #34a853;">재물</strong> 그 자체입니다. 
                                            하지만 내 사주에 땅이 약하기 때문에, 문서(계약)를 잡을 때 매우 신중해야 합니다.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 부동산 운이 들어오는 시기 -->
                            <div class="sub-section" style="margin-top: 32px;">
                                <h3 class="sub-title" style="font-size: 20px; font-weight: 700; margin-bottom: 20px;">
                                    <i class="fas fa-calendar-check mr-2"></i>
                                    2. 부동산 운이 들어오는 시기: 51세 대운의 시작
                                </h3>
                                
                                <!-- 현재 대운 -->
                                <div class="info-box" style="margin-bottom: 16px; border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white);">
                                    <div style="margin-bottom: 12px;">
                                        <strong style="font-size: 16px; color: #ea4335; display: block; margin-bottom: 8px;">
                                            • 현재 (41~50세 갑술대운):
                                        </strong>
                                        <p style="line-height: 1.8; color: #374151;">
                                            땅(戊土)이 들어오긴 했지만, 강한 나무들과 부딪히며 풍파가 많았던 시기입니다. 
                                            부동산으로 돈을 벌어도 지키기가 어려웠을 것입니다.
                                        </p>
                                    </div>
                                </div>
                                
                                <!-- 미래 대운 -->
                                <div class="info-box" style="border-left: 4px solid #fbbc05; background: linear-gradient(to right, rgba(251, 188, 5, 0.05), white);">
                                    <div>
                                        <strong style="font-size: 16px; color: #f59e0b; display: block; margin-bottom: 8px;">
                                            • 미래 (51세 이후 계유/임신대운):
                                        </strong>
                                        <p style="line-height: 1.8; color: #374151; margin-bottom: 12px;">
                                            51세부터는 하늘에서 <strong style="color: #f59e0b;">**물(水)**</strong>이 내려와 땅을 적셔주고, 
                                            단단한 <strong style="color: #f59e0b;">**금(金)**</strong>이 들어와 나무를 정리해 줍니다. 
                                            이때 잡는 부동산은 <strong style="color: #f59e0b;">"비옥한 옥토"</strong>가 됩니다. 
                                            즉, <strong style="color: #ea4335; font-size: 18px;">2027년(정미년) 이후부터 본격적인 부동산 문서운이 강하게 들어옵니다.</strong>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 12신살 상세 분석 섹션 -->
                            <div class="sub-section" style="margin-top: 32px;">
                                <h3 class="sub-title" style="font-size: 20px; font-weight: 700; margin-bottom: 20px;">
                                    <i class="fas fa-star-of-david mr-2"></i>
                                    3. 12신살 상세 분석
                                </h3>
                                
                                ${(() => {
                                    const spirits = analysisData.twelveSpirits;
                                    if (!spirits) return '<p>12신살 정보가 없습니다.</p>';
                                    
                                    // 중복 제거하고 "-"가 아닌 신살들만 수집
                                    const uniqueSpirits = [...new Set([
                                        spirits.year,
                                        spirits.month,
                                        spirits.day,
                                        spirits.hour
                                    ])].filter(s => s && s !== '-');
                                    
                                    // 상세 정보 매핑
                                    const spiritDetails = {
                                        '일록': { 
                                            color: '#34a853', 
                                            icon: 'fa-coins',
                                            title: '일록(日祿) - 노력의 대가',
                                            desc: '성실하고 근면하여 자신의 노력으로 정당한 대가를 얻습니다. 경제적으로 안정되고 실속 있는 삶을 살아가며, 전문직이나 안정적인 직장에서 성공할 가능성이 높습니다. 규칙적이고 꾸준한 노력을 통해 재물을 축적하며, 저축과 재테크를 잘합니다. 책임감이 강하고 신뢰할 수 있는 사람으로 인정받습니다.'
                                        },
                                        '역마살': { 
                                            color: '#1a73e8', 
                                            icon: 'fa-plane',
                                            title: '역마살(驛馬殺) - 이동과 변화',
                                            desc: '활동적이고 역동적이며 끊임없이 움직이고 변화를 추구합니다. 여행, 해외, 이주, 전근 등이 많으며, 새로운 환경에 빠르게 적응합니다. 무역, 관광, 해외 영업 등 이동이 많은 직업에 적합하고, 다양한 경험으로 넓은 시야를 갖습니다. 한곳에 정착하기보다 여러 곳을 옮기며 기회를 잡는 타입입니다.'
                                        },
                                        '도화살': { 
                                            color: '#ec4899', 
                                            icon: 'fa-heart',
                                            title: '도화살(桃花殺) - 매력과 인기',
                                            desc: '매력적이고 카리스마가 있어 이성에게 인기가 많습니다. 예술적 감각이 뛰어나고 감성이 풍부하며, 사교적이고 대인 관계가 원활합니다. 연예인, 예술가, 미용사, 서비스업 등 매력을 발휘하는 직업에 적합합니다. 다만 이성 관계가 복잡해질 수 있으니 신중한 선택이 필요합니다.'
                                        },
                                        '화개살': { 
                                            color: '#7c3aed', 
                                            icon: 'fa-om',
                                            title: '화개살(華蓋殺) - 예술과 철학',
                                            desc: '독창적이고 남다른 사고방식을 가진 예술가나 철학자 기질입니다. 영적 감수성이 뛰어나고 신비로운 것에 관심이 많으며, 깊이 있는 사색을 즐깁니다. 학문, 종교, 예술, 명상 등에 재능이 있고, 독자적인 세계관을 가지고 있습니다. 혼자만의 시간을 소중히 여기며, 정신적 가치를 추구합니다.'
                                        },
                                        '천살': { 
                                            color: '#ea4335', 
                                            icon: 'fa-bolt',
                                            title: '천살(天殺) - 강력한 카리스마',
                                            desc: '강력한 카리스마와 리더십으로 사람들을 이끕니다. 결단력이 있고 용감하며, 승부욕이 강해 경쟁에서 이기는 능력이 뛰어납니다. 군인, 경찰, 경영자, 정치가 등 리더십이 필요한 분야에 적합합니다. 다만 공격적이거나 독단적일 수 있으니, 감정 조절과 타인에 대한 배려가 필요합니다.'
                                        },
                                        '양인': { 
                                            color: '#dc2626', 
                                            icon: 'fa-fire',
                                            title: '양인(羊刃) - 강인함과 정의',
                                            desc: '강인하고 용맹하며 정의감이 강합니다. 불의를 참지 못하고 약자를 돕는 영웅적 면모가 있습니다. 신체적으로 강건하고 추진력이 뛰어나며, 군인, 운동선수, 외과의사 등에 적합합니다. 다만 폭력적이거나 충동적일 수 있고, 사고나 수술의 위험이 있어 안전에 주의해야 합니다.'
                                        },
                                        '귀문관': { 
                                            color: '#6366f1', 
                                            icon: 'fa-ghost',
                                            title: '귀문관(鬼門關) - 영적 감수성',
                                            desc: '영적 감수성이 뛰어나고 직감이 강합니다. 꿈이나 예감이 잘 맞고, 보이지 않는 세계에 대한 이해력이 있습니다. 심리상담, 점술, 종교, 명상 등에 재능이 있으며, 사람의 마음을 잘 읽습니다. 다만 신경이 예민하고 불안감을 느끼기 쉬우므로, 심리적 안정과 긍정적인 마인드가 필요합니다.'
                                        },
                                        '장성살': { 
                                            color: '#f59e0b', 
                                            icon: 'fa-chess-king',
                                            title: '장성살(將星殺) - 장군의 별',
                                            desc: '타고난 리더로서 조직을 이끄는 능력이 뛰어납니다. 전략적 사고와 계획 능력이 탁월하고, 책임감이 강하며 결단력이 있습니다. 경영자, 군인, 정치가, 팀장 등 리더십이 필요한 직업에 적합하고, 높은 직위에 오를 가능성이 높습니다. 다만 권위적이거나 고집스러울 수 있으니 유연성을 키우세요.'
                                        },
                                        '육해살': { 
                                            color: '#9333ea', 
                                            icon: 'fa-exclamation-triangle',
                                            title: '육해살(六害殺) - 시련과 성장',
                                            desc: '인생에서 크고 작은 장애물을 만나지만, 이를 통해 강해지고 성숙해집니다. 신중하고 조심스러우며, 어려움을 극복하는 과정에서 지혜와 인내심을 배웁니다. 대인 관계에서 오해나 갈등이 있을 수 있으나, 위기 대처 능력이 뛰어나고 끈기로 목표를 달성합니다. 법률가, 상담사, 사회복지사 등 갈등 해결이나 어려운 사람을 돕는 직업에 적합합니다. 긍정적인 마인드를 유지하고, 신중하되 지나치게 의심하지 않는 것이 중요합니다.'
                                        }
                                    };
                                    
                                    if (uniqueSpirits.length === 0) {
                                        return '<p style="text-align: center; color: #9ca3af; padding: 20px;">특별한 12신살이 없습니다.</p>';
                                    }
                                    
                                    // 색상별 rgba 값 매핑
                                    const colorMap = {
                                        '#34a853': '52, 168, 83',
                                        '#1a73e8': '26, 115, 232',
                                        '#ec4899': '236, 72, 153',
                                        '#7c3aed': '124, 58, 237',
                                        '#ea4335': '234, 67, 53',
                                        '#dc2626': '220, 38, 38',
                                        '#6366f1': '99, 102, 241',
                                        '#9333ea': '147, 51, 234',
                                        '#f59e0b': '245, 158, 11'
                                    };
                                    
                                    return uniqueSpirits.map(spirit => {
                                        const detail = spiritDetails[spirit];
                                        if (!detail) return '';
                                        
                                        const rgba = colorMap[detail.color] || '245, 158, 11';
                                        
                                        return '<div class="info-box" style="margin-bottom: 20px; border-left: 4px solid ' + detail.color + '; background: linear-gradient(to right, rgba(' + rgba + ', 0.05), white); padding: 20px;">' +
                                            '<h4 style="font-size: 18px; font-weight: 700; margin-bottom: 12px; color: ' + detail.color + ';">' +
                                            '<i class="fas ' + detail.icon + ' mr-2"></i>' +
                                            detail.title +
                                            '</h4>' +
                                            '<p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">' + detail.desc + '</p>' +
                                            '</div>';
                                    }).join('');
                                })()}
                            </div>
                        </div>
                    </div>
                \`;
            }

            // 제2장: 일주분석 (계속)
            function renderTab2() {
                console.log('[renderTab2] 시작');
                console.log('[renderTab2] analysisData:', analysisData);
                
                const dayMaster = analysisData?.dayMasterAnalysis;
                const bodyStrength = analysisData?.bodyStrength;
                const elementsDetailed = analysisData?.elementsDetailed;
                
                console.log('[renderTab2] dayMaster:', dayMaster);
                console.log('[renderTab2] dayMaster 존재:', !!dayMaster);
                
                if (dayMaster) {
                    console.log('[renderTab2] dayMaster.character:', dayMaster.character);
                    console.log('[renderTab2] dayMaster.lifestyle:', dayMaster.lifestyle);
                }
                
                if (!dayMaster) {
                    console.error('[renderTab2] ❌ CRITICAL: dayMaster가 없습니다!');
                    console.error('[renderTab2] analysisData:', JSON.stringify(analysisData, null, 2));
                    return \`<div id="tab2" class="tab-content" style="min-height: 400px; background: #fff3cd; padding: 20px;">
                        <div class="section">
                            <h2 class="section-title" style="color: #dc2626; font-size: 24px; font-weight: bold;">
                                <i class="fas fa-exclamation-triangle mr-2"></i>
                                ⚠️ 일주 분석 데이터가 없습니다
                            </h2>
                            <div class="info-box" style="border-left: 4px solid #dc2626; background: #fee2e2; padding: 20px; margin-top: 20px;">
                                <p style="font-size: 16px; font-weight: bold; color: #991b1b;">일주 분석 데이터를 찾을 수 없습니다.</p>
                                <p style="margin-top: 12px; color: #7f1d1d;">
                                    이 문제를 해결하려면:
                                </p>
                                <ul style="margin-top: 12px; padding-left: 20px; color: #7f1d1d;">
                                    <li>페이지를 새로고침하고 사주를 다시 계산해주세요</li>
                                    <li>브라우저 콘솔(F12)을 열어 에러 메시지를 확인해주세요</li>
                                    <li>문제가 계속되면 관리자에게 문의해주세요</li>
                                </ul>
                                <p style="margin-top: 16px; font-size: 14px; color: #991b1b;">
                                    <strong>디버깅 정보:</strong> dayMasterAnalysis = null
                                </p>
                            </div>
                        </div>
                    </div>\`;
                }
                
                console.log('[renderTab2] ✅ dayMaster 있음, 렌더링 진행');
                
                return \`
                    <div id="tab2" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-user-circle mr-2"></i>
                                일주 분석
                            </h2>
                            
                            <!-- 나는 어떤 사람일까 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-user-circle mr-2" style="color: #1a73e8;"></i>
                                    1. 나는 어떤 사람일까?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #1a73e8; background: linear-gradient(to right, rgba(26, 115, 232, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${dayMaster.character.overview}</p>
                                </div>
                            </div>
                            
                            <!-- 장점 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-thumbs-up mr-2" style="color: #34a853;"></i>
                                    2. 장점
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${dayMaster.character.strengths.map(s => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-check-circle" style="position: absolute; left: 0; top: 12px; color: #34a853;"></i>
                                                \${s}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 단점 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-exclamation-triangle mr-2" style="color: #ea4335;"></i>
                                    3. 단점
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${dayMaster.character.weaknesses.map(w => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-times-circle" style="position: absolute; left: 0; top: 12px; color: #ea4335;"></i>
                                                \${w}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 생활 양식 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-home mr-2" style="color: #fbbc05;"></i>
                                    4. 생활 양식
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #fbbc05; background: linear-gradient(to right, rgba(251, 188, 5, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${dayMaster.lifestyle.livingStyle}</p>
                                </div>
                            </div>
                            
                            <!-- 행동 성향 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-walking mr-2" style="color: #7c3aed;"></i>
                                    5. 행동 성향
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${dayMaster.lifestyle.behaviorPattern}</p>
                                </div>
                            </div>
                            
                            <!-- 타고난 기질과 성품 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-dna mr-2" style="color: #06b6d4;"></i>
                                    6. 타고난 기질과 성품
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #06b6d4; background: linear-gradient(to right, rgba(6, 182, 212, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${dayMaster.lifestyle.innateTemperament}</p>
                                </div>
                            </div>
                            
                            <!-- 대인 성향 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-users mr-2" style="color: #f59e0b;"></i>
                                    7. 나의 대인 성향
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${dayMaster.lifestyle.relationshipStyle}</p>
                                </div>
                            </div>
                            
                            <!-- 신강/신약 분석 -->
                            \${bodyStrength ? \`
                            <div class="sub-section">
                                <h3 class="sub-title">8. 신강/신약 분석</h3>
                                <div class="info-box \${bodyStrength.type === '신강' ? 'success' : bodyStrength.type === '신약' ? 'warning' : ''}\">
                                    <h4 style="font-size: 18px; font-weight: bold; margin-bottom: 12px;">
                                        \${bodyStrength.type}\${bodyStrength.level != null ? \` (강도: \${bodyStrength.level.toFixed(0)}%)\` : ''}
                                    </h4>
                                    <p>\${bodyStrength.description || '신강/신약 분석 중입니다.'}</p>
                                </div>
                                
                                \${bodyStrength.advantages && bodyStrength.advantages.length > 0 ? \`
                                <div class="grid-2" style="margin-top: 16px;">
                                    <div>
                                        <h4 style="font-weight: 600; margin-bottom: 8px; color: #10b981;">장점</h4>
                                        <ul class="info-list">
                                            \${bodyStrength.advantages.map(a => \`<li>\${a}</li>\`).join('')}
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 style="font-weight: 600; margin-bottom: 8px; color: #ef4444;">단점</h4>
                                        <ul class="info-list">
                                            \${bodyStrength.disadvantages && bodyStrength.disadvantages.length > 0 ? bodyStrength.disadvantages.map(d => \`<li>\${d}</li>\`).join('') : '<li>단점 분석 중입니다.</li>'}
                                        </ul>
                                    </div>
                                </div>
                                \` : ''}
                                
                                \${bodyStrength.recommendations && bodyStrength.recommendations.length > 0 ? \`
                                <div style="margin-top: 16px;">
                                    <h4 style="font-weight: 600; margin-bottom: 8px;">추천 사항</h4>
                                    <ul class="info-list">
                                        \${bodyStrength.recommendations.map(r => \`<li>\${r}</li>\`).join('')}
                                    </ul>
                                </div>
                                \` : ''}
                            </div>
                            \` : ''}
                        </div>
                    </div>
                \`;
            }

            // 제3장: 십성
            function renderTab3() {
                const tenGods = analysisData.tenGods;
                const personality = analysisData.personality;
                
                // 십성 카운트 및 주요 십성 파악
                const tenGodsCount = {};
                [tenGods.year, tenGods.month, tenGods.hour].forEach(pillar => {
                    const stemGod = pillar.stem.replace(/\(.*\)/, '').trim();
                    const branchGod = pillar.branch.replace(/\(.*\)/, '').trim();
                    
                    if (stemGod && stemGod !== '일주' && stemGod !== '-') {
                        tenGodsCount[stemGod] = (tenGodsCount[stemGod] || 0) + 1;
                    }
                    if (branchGod && branchGod !== '일지' && branchGod !== '-') {
                        tenGodsCount[branchGod] = (tenGodsCount[branchGod] || 0) + 1;
                    }
                });
                
                const sortedTenGods = Object.entries(tenGodsCount).sort((a, b) => b[1] - a[1]);
                const mainTenGod = sortedTenGods[0] ? sortedTenGods[0][0] : null;
                
                // 십성 설명 데이터
                const tenGodsInfo = {
                    '비견': { name: '비견(比肩)', icon: 'fas fa-users', color: '#3B82F6', meaning: '형제, 동료, 경쟁', positive: '독립심, 자존심, 추진력', negative: '고집, 독선, 경쟁심' },
                    '겁재': { name: '겁재(劫財)', icon: 'fas fa-fist-raised', color: '#EF4444', meaning: '재물 빼앗김, 경쟁, 투쟁', positive: '적극성, 승부욕, 개척정신', negative: '충동성, 낭비, 손재' },
                    '식신': { name: '식신(食神)', icon: 'fas fa-utensils', color: '#10B981', meaning: '표현, 배설, 여유', positive: '낙천적, 예술적, 창의적', negative: '게으름, 안일함, 낭비' },
                    '상관': { name: '상관(傷官)', icon: 'fas fa-palette', color: '#F59E0B', meaning: '표현, 재능, 반항', positive: '재능, 표현력, 독창성', negative: '반항심, 비판적, 예민함' },
                    '편재': { name: '편재(偏財)', icon: 'fas fa-coins', color: '#8B5CF6', meaning: '유동재산, 사업, 투자', positive: '사교성, 재물운, 사업수완', negative: '낭비, 투기, 외도' },
                    '정재': { name: '정재(正財)', icon: 'fas fa-piggy-bank', color: '#EC4899', meaning: '고정재산, 안정, 절약', positive: '성실함, 절약, 안정추구', negative: '인색함, 보수적, 융통성부족' },
                    '편관': { name: '편관(偏官)', icon: 'fas fa-bolt', color: '#DC2626', meaning: '권력, 폭력, 변화', positive: '추진력, 개척정신, 강인함', negative: '충동적, 폭력적, 무모함' },
                    '정관': { name: '정관(正官)', icon: 'fas fa-crown', color: '#7C3AED', meaning: '명예, 지위, 책임', positive: '책임감, 명예, 정직', negative: '권위적, 형식적, 소극적' },
                    '편인': { name: '편인(偏印)', icon: 'fas fa-book-reader', color: '#6366F1', meaning: '학문, 종교, 고독', positive: '학구적, 직관력, 독창성', negative: '고독, 편식, 까다로움' },
                    '정인': { name: '정인(正印)', icon: 'fas fa-graduation-cap', color: '#06B6D4', meaning: '학문, 명예, 모성', positive: '학습능력, 명예, 인덕', negative: '의존적, 수동적, 게으름' }
                };
                
                return \`
                    <div id="tab3" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-network-wired mr-2"></i>
                                십성 분석
                            </h2>
                            
                            \${mainTenGod && tenGodsInfo[mainTenGod] ? \`
                            <!-- 주요 십성 -->
                            <div class="info-box" style="border-left-color: \${tenGodsInfo[mainTenGod].color}; background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);">
                                <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px;">
                                    <div style="font-size: 48px; color: \${tenGodsInfo[mainTenGod].color};">
                                        <i class="\${tenGodsInfo[mainTenGod].icon}"></i>
                                    </div>
                                    <div>
                                        <h3 style="font-size: 24px; font-weight: bold; color: #1f2937; margin-bottom: 4px;">
                                            주요 십성: \${tenGodsInfo[mainTenGod].name}
                                        </h3>
                                        <p style="color: #6b7280; font-size: 14px;">\${tenGodsInfo[mainTenGod].meaning}</p>
                                    </div>
                                </div>
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                                    <div>
                                        <strong style="color: #10b981;">✓ 긍정적:</strong> \${tenGodsInfo[mainTenGod].positive}
                                    </div>
                                    <div>
                                        <strong style="color: #ef4444;">✗ 부정적:</strong> \${tenGodsInfo[mainTenGod].negative}
                                    </div>
                                </div>
                            </div>
                            \` : ''}
                            
                            <!-- 십성 표 -->
                            <div class="sub-section">
                                <h3 class="sub-title"><i class="fas fa-table mr-2"></i>나의 십성</h3>
                                <table style="width: 100%; border-collapse: collapse; border: 1px solid #d1d5db; margin: 20px 0;">
                                    <thead>
                                        <tr style="background: #f9fafb;">
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">구분</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">년주</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">월주</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #fef3c7; font-size: 14px; font-weight: 600; text-align: center;">일주</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">시주</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 14px; font-weight: 600; text-align: center;">천간 십성</th>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.year.stem.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.month.stem.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.day.stem.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.hour.stem.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 14px; font-weight: 600; text-align: center;">지지 십성</th>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.year.branch.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.month.branch.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.day.branch.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 16px; font-weight: 600;">\${tenGods.hour.branch.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                                
                                <!-- 천간/지지 한자 표시 테이블 -->
                                <table style="width: 100%; border-collapse: collapse; border: 1px solid #d1d5db; margin: 20px 0;">
                                    <thead>
                                        <tr style="background: #f9fafb;">
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;"></th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">생시</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #fef3c7; font-size: 14px; font-weight: 600; text-align: center;">생일</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">생월</th>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; font-size: 14px; font-weight: 600; text-align: center;">생년</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 14px; font-weight: 600; text-align: center;">천간</th>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">\${analysisData.saju.hourStem || '?'}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.hourStem ? analysisData.saju.hourStem : '?'})</div>
                                            </td>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px; color: #0ea5e9;">\${analysisData.saju.dayStem}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.dayStem})</div>
                                            </td>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">\${analysisData.saju.monthStem}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.monthStem})</div>
                                            </td>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">\${analysisData.saju.yearStem}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.yearStem})</div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 14px; font-weight: 600; text-align: center;">십성</th>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 14px;">\${tenGods.hour.stem.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 14px;">\${tenGods.day.stem.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 14px;">\${tenGods.month.stem.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 14px;">\${tenGods.year.stem.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 14px; font-weight: 600; text-align: center;">지지</th>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">\${analysisData.saju.hourBranch || '?'}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.hourBranch ? analysisData.saju.hourBranch : '?'})</div>
                                            </td>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px; color: #0ea5e9;">\${analysisData.saju.dayBranch}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.dayBranch})</div>
                                            </td>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">\${analysisData.saju.monthBranch}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.monthBranch})</div>
                                            </td>
                                            <td style="padding: 16px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 32px; font-weight: bold; margin-bottom: 4px;">\${analysisData.saju.yearBranch}</div>
                                                <div style="font-size: 12px; color: #6b7280;">(\${analysisData.saju.yearBranch})</div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <th style="padding: 12px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 14px; font-weight: 600; text-align: center;">십성</th>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 14px;">\${tenGods.hour.branch.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: #fef3c7;">
                                                <div style="font-size: 14px;">\${tenGods.day.branch.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 14px;">\${tenGods.month.branch.replace(/\\(.*\\)/, '')}</div>
                                            </td>
                                            <td style="padding: 12px; border: 1px solid #d1d5db; text-align: center; background: white;">
                                                <div style="font-size: 14px;">\${tenGods.year.branch.replace(/\\(.*\\)/, '') || '-'}</div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            
                            <!-- 성격 분석 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-user-circle mr-2" style="color: #7c3aed;"></i>
                                    일간 기반 성격 분석
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; font-size: 16px; color: #374151;">\${personality}</p>
                                </div>
                            </div>
                            
                            <!-- 십성 상세 설명 -->
                            <div class="sub-section">
                                <h3 class="sub-title"><i class="fas fa-info-circle mr-2"></i>십성 상세 설명</h3>
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px;">
                                    \${Object.entries(tenGodsInfo).map(([key, info]) => \`
                                        <div class="info-box" style="border-left: 4px solid \${info.color}; \${tenGodsCount[key] ? 'background: #f0fdf4;' : ''}">
                                            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                                                <div style="font-size: 24px; color: \${info.color};">
                                                    <i class="\${info.icon}"></i>
                                                </div>
                                                <div>
                                                    <h4 style="font-weight: 600; font-size: 16px; margin: 0;">\${info.name}</h4>
                                                    \${tenGodsCount[key] ? \`<span style="font-size: 12px; color: #10b981;">✓ 사주에 포함됨 (\${tenGodsCount[key]}개)</span>\` : ''}
                                                </div>
                                            </div>
                                            <p style="font-size: 13px; color: #6b7280; margin-bottom: 8px;"><strong>의미:</strong> \${info.meaning}</p>
                                            <p style="font-size: 13px; color: #059669; margin-bottom: 4px;"><strong>✓</strong> \${info.positive}</p>
                                            <p style="font-size: 13px; color: #dc2626;"><strong>✗</strong> \${info.negative}</p>
                                        </div>
                                    \`).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }

            // 제4장: 재물운
            function renderTab4() {
                const wealth = analysisData.wealthFortune;
                
                if (!wealth) {
                    return \`<div id="tab4" class="tab-content"><p>재물운 분석 데이터를 준비 중입니다.</p></div>\`;
                }
                
                return \`
                    <div id="tab4" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-coins mr-2"></i>
                                재물운
                            </h2>
                            
                            <!-- 재물운 총운 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-chart-line mr-2" style="color: #fbbc05;"></i>
                                    1. 재물운 총운
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #fbbc05; background: linear-gradient(to right, rgba(251, 188, 5, 0.05), white); padding: 20px;">
                                    <p style="font-size: 16px; line-height: 1.8; color: #374151; white-space: pre-wrap;">\${wealth.overall}</p>
                                </div>
                            </div>
                            
                            <!-- 시기별 재물운 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-calendar-alt mr-2" style="color: #7c3aed;"></i>
                                    2. 시기별 재물운
                                </h3>
                                <div style="display: grid; gap: 16px;">
                                    <div class="info-box" style="border-left: 4px solid #1a73e8; background: linear-gradient(to right, rgba(26, 115, 232, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #1a73e8; font-size: 16px;">
                                            <i class="fas fa-child mr-2"></i>초년기 (1-30세)
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${wealth.earlyLife}</p>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #34a853; font-size: 16px;">
                                            <i class="fas fa-user mr-2"></i>중년기 (31-60세)
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${wealth.midLife}</p>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #f59e0b; font-size: 16px;">
                                            <i class="fas fa-user-tie mr-2"></i>말년기 (61세~)
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${wealth.lateLife}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 재물을 모으는 강점 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-thumbs-up mr-2" style="color: #34a853;"></i>
                                    3. 재물을 모으는 강점
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${wealth.strengths.map(s => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-check-circle" style="position: absolute; left: 0; top: 12px; color: #34a853;"></i>
                                                \${s}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 주의할 점 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-exclamation-triangle mr-2" style="color: #ea4335;"></i>
                                    4. 주의할 점
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${wealth.weaknesses.map(w => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-times-circle" style="position: absolute; left: 0; top: 12px; color: #ea4335;"></i>
                                                \${w}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 재테크 조언 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-lightbulb mr-2" style="color: #fbbc05;"></i>
                                    5. 재테크 조언
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #fbbc05; background: linear-gradient(to right, rgba(251, 188, 5, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${wealth.recommendations.map(r => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-arrow-right" style="position: absolute; left: 0; top: 12px; color: #fbbc05;"></i>
                                                \${r}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }

            // 제5장: 애정운
            function renderTab5() {
                const love = analysisData.loveFortune;
                
                if (!love) {
                    return \`<div id="tab5" class="tab-content"><p>애정운 분석 데이터를 준비 중입니다.</p></div>\`;
                }
                
                return \`
                    <div id="tab5" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-heart mr-2"></i>
                                애정운 & 결혼운
                            </h2>
                            
                            <!-- 애정운 섹션 -->
                            <h3 style="font-size: 20px; font-weight: 700; color: #ea4335; margin: 24px 0 20px 0; padding-bottom: 12px; border-bottom: 2px solid #ea4335;">
                                💕 애정운
                            </h3>
                            
                            <!-- 이성이 느끼는 나의 매력 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-star mr-2" style="color: #ec4899;"></i>
                                    1. 이성이 느끼는 나의 매력
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #ec4899; background: linear-gradient(to right, rgba(236, 72, 153, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.charm}</p>
                                </div>
                            </div>
                            
                            <!-- 나의 연애 성향 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-heart mr-2" style="color: #ea4335;"></i>
                                    2. 나의 연애 성향
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.loveStyle}</p>
                                </div>
                            </div>
                            
                            <!-- 피해야 할 사람 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-ban mr-2" style="color: #dc2626;"></i>
                                    3. 이런 사람은 피하세요
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #dc2626; background: linear-gradient(to right, rgba(220, 38, 38, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${love.avoid.map(a => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-times-circle" style="position: absolute; left: 0; top: 12px; color: #dc2626;"></i>
                                                \${a}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 운명의 짝 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-heart-circle mr-2" style="color: #ec4899;"></i>
                                    4. 내 운명의 짝은?
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #ec4899; background: linear-gradient(to right, rgba(236, 72, 153, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.soulmate}</p>
                                </div>
                            </div>
                            
                            <!-- 애정운 흐름 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-chart-line mr-2" style="color: #7c3aed;"></i>
                                    5. 내 애정운은 어떻게 흘러갈까?
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.loveTrend}</p>
                                </div>
                            </div>
                            
                            <!-- 행운의 아이템 & 장소 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-clover mr-2" style="color: #10b981;"></i>
                                    6. 애정운 UP
                                </h4>
                                <div style="display: grid; gap: 16px;">
                                    <div class="info-box" style="border-left: 4px solid #10b981; background: linear-gradient(to right, rgba(16, 185, 129, 0.05), white); padding: 20px;">
                                        <p style="font-weight: 700; margin-bottom: 12px; color: #10b981; font-size: 16px;">
                                            🎁 행운의 아이템
                                        </p>
                                        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                            \${love.luckyItems.map(item => \`<span style="background: #10b981; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${item}</span>\`).join('')}
                                        </div>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                        <p style="font-weight: 700; margin-bottom: 12px; color: #f59e0b; font-size: 16px;">
                                            📍 행운의 장소
                                        </p>
                                        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                            \${love.luckyPlaces.map(place => \`<span style="background: #f59e0b; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${place}</span>\`).join('')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 결혼운 섹션 -->
                            <h3 style="font-size: 20px; font-weight: 700; color: #ec4899; margin: 32px 0 20px 0; padding-bottom: 12px; border-bottom: 2px solid #ec4899;">
                                💍 결혼운
                            </h3>
                            
                            <!-- 결혼 비혼 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-ring mr-2" style="color: #ec4899;"></i>
                                    1. 결혼 비혼?
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #ec4899; background: linear-gradient(to right, rgba(236, 72, 153, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.marriageOrNot}</p>
                                </div>
                            </div>
                            
                            <!-- 결혼의 의미 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-book-heart mr-2" style="color: #7c3aed;"></i>
                                    2. 내게 결혼은 어떤 의미일까?
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.marriageMeaning}</p>
                                </div>
                            </div>
                            
                            <!-- 이상적인 파트너 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-user-check mr-2" style="color: #10b981;"></i>
                                    3. 어떤 사람과 결혼해야 행복할까?
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #10b981; background: linear-gradient(to right, rgba(16, 185, 129, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.idealPartner}</p>
                                </div>
                            </div>
                            
                            <!-- 행복한 결혼을 위한 노력 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-hands-helping mr-2" style="color: #f59e0b;"></i>
                                    4. 행복한 결혼 생활을 위해 필요한 노력
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${love.marriageEffort.map(e => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-arrow-right" style="position: absolute; left: 0; top: 12px; color: #f59e0b;"></i>
                                                \${e}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 자녀운 -->
                            <div class="sub-section">
                                <h4 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-baby mr-2" style="color: #06b6d4;"></i>
                                    5. 나의 자녀운은?
                                </h4>
                                <div class="info-box" style="border-left: 4px solid #06b6d4; background: linear-gradient(to right, rgba(6, 182, 212, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${love.childrenFortune}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }

            // 제6장: 직업운
            function renderTab6() {
                const career = analysisData.careerFortune;
                
                if (!career) {
                    return \`<div id="tab6" class="tab-content"><p>직업운 분석 데이터를 준비 중입니다.</p></div>\`;
                }
                
                return \`
                    <div id="tab6" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-briefcase mr-2"></i>
                                직업운
                            </h2>
                            
                            <!-- 나의 재능 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-star mr-2" style="color: #fbbc05;"></i>
                                    1. 나의 재능은 무엇일까?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.talents}</p>
                                </div>
                            </div>
                            
                            <!-- 재능 극대화 방법 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-rocket mr-2" style="color: #1a73e8;"></i>
                                    2. 재능을 극대화하기 위한 방법은?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #1a73e8; background: linear-gradient(to right, rgba(26, 115, 232, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.maximize}</p>
                                </div>
                            </div>
                            
                            <!-- 강점과 약점 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-balance-scale mr-2" style="color: #7c3aed;"></i>
                                    3. 일할 때 나의 강점과 약점
                                </h3>
                                <div style="display: grid; gap: 16px;">
                                    <div class="info-box" style="border-left: 4px solid #10b981; background: linear-gradient(to right, rgba(16, 185, 129, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #10b981; font-size: 16px;">
                                            💪 강점
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.strengths}</p>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #f59e0b; font-size: 16px;">
                                            ⚠️ 약점
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.weaknesses}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 성공할 수 있는 직업 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-briefcase mr-2" style="color: #34a853;"></i>
                                    4. 내가 성공할 수 있는 직업은?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                        \${career.suitableJobs.map(job => \`<span style="background: #34a853; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${job}</span>\`).join('')}
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 잘 맞는 직장 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-building mr-2" style="color: #7c3aed;"></i>
                                    5. 나와 잘 맞는 직장은?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.suitableCompany}</p>
                                </div>
                            </div>
                            
                            <!-- 장기적 역량 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-chart-line mr-2" style="color: #7c3aed;"></i>
                                    6. 장기적으로 어떤 역량을 키우면 좋을까?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.longTermSkills}</p>
                                </div>
                            </div>
                            
                            <!-- 안 맞는 일 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-ban mr-2" style="color: #ea4335;"></i>
                                    7. 나랑 안 맞는 일은?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.unsuitableJobs}</p>
                                </div>
                            </div>
                            
                            <!-- 도움/피해야 할 사람 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-users mr-2" style="color: #f59e0b;"></i>
                                    8. 커리어를 도와줄/피해야 할 사람
                                </h3>
                                <div style="display: grid; gap: 16px;">
                                    <div class="info-box" style="border-left: 4px solid #10b981; background: linear-gradient(to right, rgba(16, 185, 129, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #10b981; font-size: 16px;">
                                            👥 도움이 되는 사람
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.helpfulPeople}</p>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #ea4335; font-size: 16px;">
                                            🚫 피해야 할 사람
                                        </h4>
                                        <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.avoidPeople}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 사업 가능성 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-store mr-2" style="color: #fbbc05;"></i>
                                    9. 내 사업을 해도 될까?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #fbbc05; background: linear-gradient(to right, rgba(251, 188, 5, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${career.businessPotential}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }

            // 제7장: 건강운
            function renderTab7() {
                const health = analysisData.healthFortune;
                
                if (!health) {
                    return \`<div id="tab7" class="tab-content"><p>건강운 분석 데이터를 준비 중입니다.</p></div>\`;
                }
                
                return \`
                    <div id="tab7" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-heartbeat mr-2"></i>
                                건강운
                            </h2>
                            
                            <!-- 건강운 총운 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-heartbeat mr-2" style="color: #ea4335;"></i>
                                    1. 건강운 총운
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${health.overall}</p>
                                </div>
                            </div>
                            
                            <!-- 타고난 체질 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-dna mr-2" style="color: #7c3aed;"></i>
                                    2. 나의 타고난 체질과 건강 상태
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${health.constitution}</p>
                                </div>
                            </div>
                            
                            <!-- 취약 부위 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-exclamation-triangle mr-2" style="color: #dc2626;"></i>
                                    3. 부상 위험이 있는 신체 부위
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #dc2626; background: linear-gradient(to right, rgba(220, 38, 38, 0.05), white); padding: 20px;">
                                    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                        \${health.vulnerableAreas.map(area => \`<span style="background: #dc2626; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${area}</span>\`).join('')}
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 운동 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-running mr-2" style="color: #10b981;"></i>
                                    4. 나와 잘 맞는/조심해야 할 운동
                                </h3>
                                <div style="display: grid; gap: 16px;">
                                    <div class="info-box" style="border-left: 4px solid #10b981; background: linear-gradient(to right, rgba(16, 185, 129, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #10b981; font-size: 16px;">
                                            ✅ 추천 운동
                                        </h4>
                                        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                            \${health.suitableExercise.map(ex => \`<span style="background: #10b981; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${ex}</span>\`).join('')}
                                        </div>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 12px; color: #f59e0b; font-size: 16px;">
                                            ⚠️ 조심할 운동
                                        </h4>
                                        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                            \${health.avoidExercise.map(ex => \`<span style="background: #f59e0b; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${ex}</span>\`).join('')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 식습관 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-utensils mr-2" style="color: #34a853;"></i>
                                    5. 내 건강에 좋은 식습관은?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                    <ul style="list-style: none; padding: 0; margin: 0;">
                                        \${health.dietRecommendations.map(d => \`
                                            <li style="padding: 8px 0; padding-left: 24px; position: relative; line-height: 1.8; color: #374151;">
                                                <i class="fas fa-check-circle" style="position: absolute; left: 0; top: 12px; color: #34a853;"></i>
                                                \${d}
                                            </li>
                                        \`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 영양제 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-pills mr-2" style="color: #06b6d4;"></i>
                                    6. 추천 영양제
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #06b6d4; background: linear-gradient(to right, rgba(6, 182, 212, 0.05), white); padding: 20px;">
                                    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                                        \${health.supplements.map(sup => \`<span style="background: #06b6d4; color: white; padding: 6px 12px; border-radius: 16px; font-size: 14px; font-weight: 600;">\${sup}</span>\`).join('')}
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 생활 패턴 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-moon mr-2" style="color: #7c3aed;"></i>
                                    7. 내가 잘 맞는 생활 패턴은?
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #7c3aed; background: linear-gradient(to right, rgba(124, 58, 237, 0.05), white); padding: 20px;">
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${health.lifestyle}</p>
                                </div>
                            </div>
                            
                            <!-- 시기별 주의사항 -->
                            <div class="sub-section">
                                <h3 class="sub-title" style="font-size: 18px; font-weight: 700; margin-bottom: 16px;">
                                    <i class="fas fa-calendar-alt mr-2" style="color: #fbbc05;"></i>
                                    8. 시기별 주의사항
                                </h3>
                                <div class="info-box" style="border-left: 4px solid #ea4335; background: linear-gradient(to right, rgba(234, 67, 53, 0.05), white); padding: 20px; margin-bottom: 16px;">
                                    <h4 style="font-weight: 700; margin-bottom: 12px; color: #ea4335; font-size: 16px;">
                                        ⚠️ 조심해야 할 건강 이슈
                                    </h4>
                                    <p style="line-height: 1.8; color: #374151; white-space: pre-wrap;">\${health.healthIssues}</p>
                                </div>
                                <div style="display: grid; gap: 16px;">
                                    <div class="info-box" style="border-left: 4px solid #1a73e8; background: linear-gradient(to right, rgba(26, 115, 232, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 8px; color: #1a73e8; font-size: 16px;">초년기</h4>
                                        <p style="font-size: 14px; line-height: 1.8; color: #374151;">\${health.earlyLife}</p>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #34a853; background: linear-gradient(to right, rgba(52, 168, 83, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 8px; color: #34a853; font-size: 16px;">중년기</h4>
                                        <p style="font-size: 14px; line-height: 1.8; color: #374151;">\${health.midLife}</p>
                                    </div>
                                    <div class="info-box" style="border-left: 4px solid #f59e0b; background: linear-gradient(to right, rgba(245, 158, 11, 0.05), white); padding: 20px;">
                                        <h4 style="font-weight: 700; margin-bottom: 8px; color: #f59e0b; font-size: 16px;">말년기</h4>
                                        <p style="font-size: 14px; line-height: 1.8; color: #374151;">\${health.lateLife}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }

            // 제8장: 대운
            function renderTab8() {
                const daeun = analysisData.daeun;
                const daeunDetails = analysisData.daeunDetails;
                
                if (!daeun) {
                    return \`<div id="tab8" class="tab-content"><p>대운 분석 데이터를 준비 중입니다.</p></div>\`;
                }
                
                let detailsHtml = '';
                if (daeunDetails && daeunDetails.length > 0) {
                    detailsHtml = daeunDetails.map((detail, index) => \`
                        <div class="sub-section" style="border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
                            <h3 style="font-size: 18px; font-weight: bold; color: #7c3aed; margin-bottom: 16px;">
                                <i class="fas fa-calendar-check mr-2"></i>
                                대운 \${index + 1}: \${detail.ageRange} - <span class="\${getElementClass(detail.pillar[0])}">\${detail.pillar}</span>
                            </h3>
                            
                            <!-- 개요 -->
                            <div class="info-box" style="margin-bottom: 16px;">
                                <p style="font-weight: 600; margin-bottom: 8px;">📋 개요</p>
                                <p>\${detail.overview}</p>
                            </div>
                            
                            <!-- 운세 흐름 -->
                            <div class="info-box" style="margin-bottom: 16px;">
                                <p style="font-weight: 600; margin-bottom: 8px;">🔮 운세 흐름</p>
                                <p>\${detail.fortune}</p>
                            </div>
                            
                            <!-- 기회와 도전 -->
                            <div class="grid-2" style="margin-bottom: 16px;">
                                <div class="info-box success">
                                    <p style="font-weight: 600; margin-bottom: 8px;">✨ 기회</p>
                                    <ul class="info-list">
                                        \${detail.opportunities.map(o => \`<li>\${o}</li>\`).join('')}
                                    </ul>
                                </div>
                                <div class="info-box warning">
                                    <p style="font-weight: 600; margin-bottom: 8px;">⚠️ 도전과제</p>
                                    <ul class="info-list">
                                        \${detail.challenges.map(c => \`<li>\${c}</li>\`).join('')}
                                    </ul>
                                </div>
                            </div>
                            
                            <!-- 세부 운 -->
                            <div class="grid-2" style="margin-bottom: 16px;">
                                <div>
                                    <p style="font-weight: 600; margin-bottom: 4px;">💰 재물운</p>
                                    <p style="font-size: 14px;">\${detail.wealth}</p>
                                </div>
                                <div>
                                    <p style="font-weight: 600; margin-bottom: 4px;">💕 애정운</p>
                                    <p style="font-size: 14px;">\${detail.love}</p>
                                </div>
                                <div>
                                    <p style="font-weight: 600; margin-bottom: 4px;">💼 직업운</p>
                                    <p style="font-size: 14px;">\${detail.career}</p>
                                </div>
                                <div>
                                    <p style="font-weight: 600; margin-bottom: 4px;">❤️ 건강운</p>
                                    <p style="font-size: 14px;">\${detail.health}</p>
                                </div>
                            </div>
                            
                            <!-- 조언 -->
                            <div class="info-box">
                                <p style="font-weight: 600; margin-bottom: 8px;">💡 조언</p>
                                <ul class="info-list">
                                    \${detail.recommendations.map(r => \`<li>\${r}</li>\`).join('')}
                                </ul>
                            </div>
                            
                            <!-- 키워드 -->
                            <div style="margin-top: 12px;">
                                <p style="font-weight: 600; margin-bottom: 8px;">🔑 키워드</p>
                                <div>
                                    \${detail.keyWords.map(kw => \`<span class="tag primary">\${kw}</span>\`).join('')}
                                </div>
                            </div>
                        </div>
                    \`).join('');
                }
                
                return \`
                    <div id="tab8" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-calendar-check mr-2"></i>
                                대운 (大運)
                            </h2>
                            
                            <!-- 대운 개요 -->
                            <div class="sub-section">
                                <div class="info-box">
                                    <p><strong>대운 시작:</strong> \${daeun.startAge}세부터</p>
                                    <p><strong>대운 방향:</strong> \${daeun.direction}</p>
                                    <p style="margin-top: 8px; color: #6b7280; font-size: 14px;">
                                        대운은 10년 단위로 변화하는 큰 운의 흐름입니다. 각 대운마다 중요한 기회와 도전이 찾아옵니다.
                                    </p>
                                </div>
                            </div>
                            
                            <!-- 대운 기둥 요약 -->
                            <div class="sub-section">
                                <h3 class="sub-title">대운 기둥 요약</h3>
                                <table class="saju-table">
                                    <tr>
                                        <th>연령대</th>
                                        \${daeun.pillars.map(p => \`<td>\${p.age}세~\${p.age+9}세</td>\`).join('')}
                                    </tr>
                                    <tr>
                                        <th>대운 기둥</th>
                                        \${daeun.pillars.map(p => \`<td><span class="\${getElementClass(p.pillar[0])}" style="font-size: 20px; font-weight: bold;">\${p.pillar}</span></td>\`).join('')}
                                    </tr>
                                </table>
                            </div>
                            
                            <!-- 대운 상세 풀이 -->
                            <div class="sub-section">
                                <h3 class="sub-title">대운 상세 풀이</h3>
                                \${detailsHtml}
                            </div>
                        </div>
                    </div>
                    
                    <!-- Tab 9: AI 사주 상담 -->
                    <div id="tab9" class="tab-content">
                        <div class="section">
                            <h2 class="section-title">
                                <i class="fas fa-robot mr-2"></i>
                                AI 사주 상담 (Gemini)
                            </h2>
                            
                            <div class="info-box" style="background: linear-gradient(135deg, rgba(26, 115, 232, 0.05), rgba(52, 168, 83, 0.05)); border: 2px solid #4285f4;">
                                <p style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                                    <i class="fas fa-info-circle" style="color: #4285f4;"></i>
                                    <strong style="color: #1a73e8;">AI 사주 상담 서비스</strong>
                                </p>
                                <p style="color: #5f6368; line-height: 1.6;">
                                    Google Gemini AI가 당신의 사주를 분석하여 궁금한 점을 상세하게 답변해드립니다.<br>
                                    애정운, 재물운, 직업운 등 무엇이든 자유롭게 질문해보세요!
                                </p>
                            </div>
                            
                            <!-- 채팅 인터페이스 -->
                            <div id="aiChatContainer" style="margin-top: 24px;">
                                <!-- 채팅 메시지 영역 -->
                                <div id="chatMessages" style="
                                    height: 400px;
                                    overflow-y: auto;
                                    background: white;
                                    border: 2px solid rgba(66, 133, 244, 0.2);
                                    border-radius: 16px;
                                    padding: 20px;
                                    margin-bottom: 16px;
                                    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.05);
                                ">
                                    <div class="chat-message" style="text-align: center; color: #5f6368; padding: 40px 20px;">
                                        <i class="fas fa-comments" style="font-size: 48px; color: #4285f4; margin-bottom: 16px;"></i>
                                        <p>AI에게 사주에 대해 궁금한 점을 물어보세요!</p>
                                        <p style="font-size: 14px; margin-top: 8px; color: #9aa0a6;">예: "내 연애운은 어떤가요?", "올해 재물운이 궁금합니다"</p>
                                    </div>
                                </div>
                                
                                <!-- 입력 영역 -->
                                <div style="display: flex; gap: 12px;">
                                    <input 
                                        type="text" 
                                        id="aiChatInput" 
                                        placeholder="질문을 입력하세요..."
                                        style="
                                            flex: 1;
                                            padding: 14px 20px;
                                            border: 2px solid rgba(66, 133, 244, 0.3);
                                            border-radius: 24px;
                                            font-size: 15px;
                                            transition: all 0.3s;
                                            outline: none;
                                        "
                                        onkeypress="if(event.key === 'Enter') window.sendAiMessage()"
                                        onfocus="this.style.borderColor='#4285f4'; this.style.boxShadow='0 0 0 3px rgba(66, 133, 244, 0.1)'"
                                        onblur="this.style.borderColor='rgba(66, 133, 244, 0.3)'; this.style.boxShadow='none'"
                                    />
                                    <button 
                                        type="button"
                                        id="aiChatSend"
                                        onclick="window.sendAiMessage()"
                                        style="
                                            padding: 14px 28px;
                                            background: linear-gradient(135deg, #1a73e8, #4285f4);
                                            color: white;
                                            border: none;
                                            border-radius: 24px;
                                            font-weight: 600;
                                            cursor: pointer;
                                            transition: all 0.3s;
                                            box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
                                        "
                                        onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(26, 115, 232, 0.4)'"
                                        onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 12px rgba(26, 115, 232, 0.3)'"
                                    >
                                        <i class="fas fa-paper-plane mr-2"></i>전송
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                \`;
            }
            
            // 사주 저장 기능 - 전역 함수로 정의
            window.saveSajuData = async function() {
                if (!authToken || !currentUser) {
                    alert('로그인이 필요합니다.');
                    document.getElementById('loginModal').style.display = 'flex';
                    return;
                }

                if (!analysisData) {
                    alert('저장할 사주 데이터가 없습니다.');
                    return;
                }

                const personalInfo = analysisData.personalInfo;
                
                try {
                    const saveData = {
                        name: personalInfo.name,
                        gender: personalInfo.gender,
                        birth_year: personalInfo.inputDate.year,
                        birth_month: personalInfo.inputDate.month,
                        birth_day: personalInfo.inputDate.day,
                        birth_hour: personalInfo.inputDate.hour !== -1 ? personalInfo.inputDate.hour : null,
                        time_type: personalInfo.inputDate.hour !== -1 ? null : -1,
                        calendar_type: personalInfo.inputCalendarType,
                        is_leap_month: personalInfo.inputDate.isLeapMonth || false,
                        saju_data: analysisData
                    };

                    const response = await axios.post('/api/saju/save', saveData, {
                        headers: { 'Authorization': 'Bearer ' + authToken }
                    });

                    if (response.data.success) {
                        alert('사주가 성공적으로 저장되었습니다!');
                    }
                } catch (error) {
                    console.error('Error saving saju:', error);
                    alert('사주 저장에 실패했습니다: ' + (error.response?.data?.error || error.message));
                }
            }
            
            // AI 채팅 기능 - 전역 함수로 정의
            
            // AI 채팅 메시지 전송 함수
            window.sendAiMessage = async function() {
                const input = document.getElementById('aiChatInput');
                const message = input.value.trim();
                
                if (!message) {
                    alert('메시지를 입력해주세요.');
                    return;
                }
                
                // 사용자 메시지 표시
                window.addChatMessage(message, 'user');
                input.value = '';
                
                // 로딩 표시
                const loadingId = window.addChatMessage('<i class="fas fa-spinner fa-spin"></i> 답변 생성 중...', 'ai', true);
                
                try {
                    const response = await axios.post('/api/ai/chat', {
                        message: message,
                        sajuData: window.currentSajuData
                    });
                    
                    // 로딩 메시지 제거
                    document.getElementById(loadingId)?.remove();
                    
                    if (response.data.success) {
                        window.addChatMessage(response.data.response, 'ai');
                    } else if (response.data.fallback) {
                        window.addChatMessage(response.data.fallback, 'ai');
                    } else {
                        window.addChatMessage('죄송합니다. 응답을 생성할 수 없습니다.', 'ai');
                    }
                } catch (error) {
                    // 로딩 메시지 제거
                    document.getElementById(loadingId)?.remove();
                    
                    console.error('AI chat error:', error);
                    const errorMsg = error.response?.data?.fallback || 
                                    error.response?.data?.error || 
                                    'AI 서비스에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.';
                    window.addChatMessage(errorMsg, 'ai');
                }
            }
            
            // 채팅 메시지 추가 함수
            window.addChatMessage = function(text, sender, isLoading = false) {
                const messagesDiv = document.getElementById('chatMessages');
                const messageId = 'msg-' + Date.now();
                
                // 환영 메시지 제거
                const welcomeMsg = messagesDiv.querySelector('.chat-message');
                if (welcomeMsg && welcomeMsg.style.textAlign === 'center') {
                    welcomeMsg.remove();
                }
                
                const messageDiv = document.createElement('div');
                messageDiv.id = messageId;
                
                if (sender === 'user') {
                    // 사용자 메시지 스타일
                    messageDiv.style.cssText = \`
                        margin-bottom: 16px;
                        padding: 14px 18px;
                        border-radius: 18px;
                        max-width: 80%;
                        word-wrap: break-word;
                        line-height: 1.6;
                        animation: fadeIn 0.3s;
                        background: linear-gradient(135deg, #1a73e8, #4285f4);
                        color: white;
                        margin-left: auto;
                        text-align: right;
                    \`;
                    messageDiv.innerHTML = text;
                } else {
                    // AI 메시지 - 구조화된 스타일
                    messageDiv.style.cssText = \`
                        margin-bottom: 20px;
                        padding: 0;
                        max-width: 95%;
                        word-wrap: break-word;
                        animation: fadeIn 0.3s;
                        margin-right: auto;
                    \`;
                    
                    // AI 응답 파싱 및 포맷팅
                    const formattedContent = window.formatAiResponse(text);
                    messageDiv.innerHTML = formattedContent;
                }
                
                messagesDiv.appendChild(messageDiv);
                messagesDiv.scrollTop = messagesDiv.scrollHeight;
                
                return messageId;
            }
            
            // AI 응답 포맷팅 함수
            window.formatAiResponse = function(text) {
                // 로딩 중이면 그대로 반환
                if (text.includes('fa-spinner')) {
                    return \`<div style="padding: 14px 18px; background: rgba(66, 133, 244, 0.08); border-radius: 18px;">
                        <i class="fas fa-robot" style="margin-right: 8px; color: #4285f4;"></i>\${text}
                    </div>\`;
                }
                
                let formatted = '';
                
                // 인사말 헤더
                formatted += \`
                    <div style="background: linear-gradient(135deg, #1a73e8, #4285f4); color: white; padding: 16px 20px; border-radius: 12px 12px 0 0; margin-bottom: 2px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <i class="fas fa-robot" style="font-size: 24px;"></i>
                            <div>
                                <div style="font-weight: 600; font-size: 16px;">AI 사주 상담</div>
                                <div style="font-size: 12px; opacity: 0.9;">Powered by Gemini 2.0</div>
                            </div>
                        </div>
                    </div>
                \`;
                
                // 텍스트를 섹션으로 분리
                const sections = text.split(/\\*\\*\\d+\\./).filter(s => s.trim());
                
                // 인사말 (첫 번째 섹션)
                if (sections.length > 0) {
                    const greeting = sections[0].trim().split('\\n')[0];
                    formatted += \`
                        <div style="background: white; padding: 20px; border-left: 4px solid #4285f4;">
                            <p style="line-height: 1.8; color: #202124; margin: 0;">\${greeting}</p>
                        </div>
                    \`;
                }
                
                // 섹션별 처리
                const sectionColors = [
                    { color: '#34a853', icon: 'fa-calendar-day' },      // 일간 분석
                    { color: '#fbbc05', icon: 'fa-chart-line' },        // 사주팔자 분석
                    { color: '#1a73e8', icon: 'fa-clock' },             // 운세
                    { color: '#ea4335', icon: 'fa-lightbulb' },         // 조언
                    { color: '#7c3aed', icon: 'fa-star' }               // 기타
                ];
                
                // 번호가 있는 섹션들 처리
                let sectionIndex = 0;
                const numberedSections = text.match(/\\*\\*\\d+\\.\\s*([^:*]+):\\*\\*([^*]+(?:\\*[^*]+\\*[^*]*)*)/g);
                
                if (numberedSections) {
                    numberedSections.forEach((section, idx) => {
                        const match = section.match(/\\*\\*\\d+\\.\\s*([^:*]+):\\*\\*(.+)/s);
                        if (match) {
                            const title = match[1].trim();
                            let content = match[2].trim();
                            
                            const colorConfig = sectionColors[idx % sectionColors.length];
                            
                            // 내용에서 하위 항목 처리
                            content = content.replace(/\\*\\s*\\*\\*([^*]+)\\*\\*/g, '<strong style="color: ' + colorConfig.color + ';">• $1</strong>');
                            content = content.replace(/\\n/g, '<br>');
                            
                            formatted += \`
                                <div style="background: white; padding: 20px; border-left: 4px solid \${colorConfig.color}; margin-top: 2px;">
                                    <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 12px; color: \${colorConfig.color}; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas \${colorConfig.icon}"></i>
                                        \${idx + 1}. \${title}
                                    </h3>
                                    <div style="line-height: 1.8; color: #374151;">
                                        \${content}
                                    </div>
                                </div>
                            \`;
                        }
                    });
                } else {
                    // 번호가 없는 경우 전체를 하나의 섹션으로
                    formatted += \`
                        <div style="background: white; padding: 20px; border-left: 4px solid #4285f4; margin-top: 2px;">
                            <div style="line-height: 1.8; color: #374151;">
                                \${text.replace(/\\n/g, '<br>')}
                            </div>
                        </div>
                    \`;
                }
                
                // 마무리 푸터
                formatted += \`
                    <div style="background: rgba(66, 133, 244, 0.05); padding: 12px 20px; border-radius: 0 0 12px 12px; margin-top: 2px;">
                        <p style="font-size: 12px; color: #5f6368; margin: 0; text-align: center;">
                            💡 추가 질문이 있으시면 언제든지 물어보세요!
                        </p>
                    </div>
                \`;
                
                return formatted;
            }
            
            }); // DOMContentLoaded 끝
        </script>
    </body>
    </html>
  `);
});

// 관리자 대시보드
app.get('/admin', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>관리자 대시보드 - 사주 명리학</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
        <style>
            /* 기본 스타일 */
            body { 
                margin: 0;
                padding: 0;
                overflow-x: hidden;
            }
            
            /* 사이드바 - 데스크탑 */
            .sidebar { 
                position: fixed; 
                left: 0; 
                top: 0; 
                bottom: 0; 
                width: 250px; 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                overflow-y: auto;
                z-index: 1000;
                transition: transform 0.3s ease-in-out;
            }
            
            /* 사이드바 - 모바일 (기본 숨김) */
            @media (max-width: 768px) {
                .sidebar {
                    transform: translateX(-100%);
                }
                .sidebar.active {
                    transform: translateX(0);
                }
            }
            
            /* 메인 콘텐츠 */
            .main-content { 
                margin-left: 250px; 
                min-height: 100vh; 
                background: #f3f4f6;
                transition: margin-left 0.3s ease-in-out;
            }
            
            @media (max-width: 768px) {
                .main-content {
                    margin-left: 0;
                }
            }
            
            /* 모바일 헤더 */
            .mobile-header {
                display: none;
                position: sticky;
                top: 0;
                z-index: 999;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 16px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            @media (max-width: 768px) {
                .mobile-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
            }
            
            /* 오버레이 */
            .sidebar-overlay {
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0,0,0,0.5);
                z-index: 999;
            }
            
            @media (max-width: 768px) {
                .sidebar-overlay.active {
                    display: block;
                }
            }
            
            .sidebar-link { 
                display: flex; 
                align-items: center; 
                padding: 12px 20px; 
                color: white; 
                transition: background 0.3s;
                cursor: pointer;
            }
            .sidebar-link:hover, .sidebar-link.active { 
                background: rgba(255,255,255,0.2); 
            }
            .card { 
                background: white; 
                border-radius: 8px; 
                padding: 20px; 
                box-shadow: 0 2px 4px rgba(0,0,0,0.1); 
            }
            
            @media (max-width: 768px) {
                .card {
                    padding: 16px;
                }
            }
            
            .stat-card { 
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                color: white; 
            }
            .table-row:hover { 
                background: #f9fafb; 
            }
            
            /* 테이블 반응형 */
            @media (max-width: 768px) {
                .overflow-x-auto {
                    overflow-x: auto;
                    -webkit-overflow-scrolling: touch;
                }
                
                table {
                    min-width: 800px;
                }
                
                .p-8 {
                    padding: 16px !important;
                }
                
                .text-3xl {
                    font-size: 1.5rem !important;
                }
            }
            
            /* 햄버거 메뉴 버튼 */
            .menu-button {
                background: none;
                border: none;
                color: white;
                font-size: 24px;
                cursor: pointer;
                padding: 8px;
            }
        </style>
    </head>
    <body>
        <!-- 모바일 헤더 -->
        <div class="mobile-header">
            <button class="menu-button" onclick="toggleSidebar()">
                <i class="fas fa-bars"></i>
            </button>
            <h1 class="text-xl font-bold">관리자</h1>
            <div style="width: 40px;"></div>
        </div>
        
        <!-- 사이드바 오버레이 -->
        <div class="sidebar-overlay" id="sidebarOverlay" onclick="toggleSidebar()"></div>
        
        <!-- 사이드바 -->
        <div class="sidebar text-white" id="sidebar">
            <div class="p-6 border-b border-white/20">
                <h1 class="text-2xl font-bold">
                    <i class="fas fa-user-shield mr-2"></i>관리자
                </h1>
                <p class="text-sm mt-2 opacity-80" id="adminName">로딩 중...</p>
            </div>
            
            <nav class="py-4">
                <a href="#" onclick="showSection('dashboard')" class="sidebar-link active" data-section="dashboard">
                    <i class="fas fa-chart-line w-6"></i>
                    <span>대시보드</span>
                </a>
                <a href="#" onclick="showSection('users')" class="sidebar-link" data-section="users">
                    <i class="fas fa-users w-6"></i>
                    <span>사용자 관리</span>
                </a>
                <a href="#" onclick="showSection('saju')" class="sidebar-link" data-section="saju">
                    <i class="fas fa-book w-6"></i>
                    <span>사주 기록 관리</span>
                </a>
                <a href="#" onclick="showSection('system')" class="sidebar-link" data-section="system">
                    <i class="fas fa-cog w-6"></i>
                    <span>시스템 관리</span>
                </a>
            </nav>
            
            <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-white/20">
                <button onclick="logout()" class="w-full bg-white/20 hover:bg-white/30 py-2 px-4 rounded transition">
                    <i class="fas fa-sign-out-alt mr-2"></i>로그아웃
                </button>
                <a href="/" class="block text-center mt-2 text-sm opacity-80 hover:opacity-100">
                    <i class="fas fa-home mr-1"></i>메인 페이지
                </a>
            </div>
        </div>

        <!-- 메인 콘텐츠 -->
        <div class="main-content">
            <!-- 대시보드 섹션 -->
            <div id="section-dashboard" class="section">
                <div class="p-8">
                    <h2 class="text-3xl font-bold mb-6">
                        <i class="fas fa-chart-line mr-2"></i>대시보드
                    </h2>

                    <!-- 통계 카드 -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div class="card stat-card">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm opacity-80">총 사용자</p>
                                    <p class="text-3xl font-bold mt-2" id="totalUsers">-</p>
                                </div>
                                <i class="fas fa-users text-4xl opacity-50"></i>
                            </div>
                        </div>
                        
                        <div class="card stat-card">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm opacity-80">총 사주 기록</p>
                                    <p class="text-3xl font-bold mt-2" id="totalSaju">-</p>
                                </div>
                                <i class="fas fa-book text-4xl opacity-50"></i>
                            </div>
                        </div>
                        
                        <div class="card stat-card">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm opacity-80">최근 가입자 (7일)</p>
                                    <p class="text-3xl font-bold mt-2" id="recentUsers">-</p>
                                </div>
                                <i class="fas fa-user-plus text-4xl opacity-50"></i>
                            </div>
                        </div>
                        
                        <div class="card stat-card">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm opacity-80">최근 사주 (7일)</p>
                                    <p class="text-3xl font-bold mt-2" id="recentSaju">-</p>
                                </div>
                                <i class="fas fa-calendar-plus text-4xl opacity-50"></i>
                            </div>
                        </div>
                    </div>

                    <!-- 차트 -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div class="card">
                            <h3 class="text-lg font-semibold mb-4">일별 가입자 추이 (최근 30일)</h3>
                            <canvas id="usersChart"></canvas>
                        </div>
                        
                        <div class="card">
                            <h3 class="text-lg font-semibold mb-4">일별 사주 기록 추이 (최근 30일)</h3>
                            <canvas id="sajuChart"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 사용자 관리 섹션 -->
            <div id="section-users" class="section hidden">
                <div class="p-8">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-3xl font-bold">
                            <i class="fas fa-users mr-2"></i>사용자 관리
                        </h2>
                        <button onclick="loadUsers()" class="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
                            <i class="fas fa-sync-alt mr-2"></i>새로고침
                        </button>
                    </div>

                    <div class="card">
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="border-b">
                                        <th class="text-left p-3">ID</th>
                                        <th class="text-left p-3">이메일</th>
                                        <th class="text-left p-3">이름</th>
                                        <th class="text-left p-3">역할</th>
                                        <th class="text-left p-3">사주 기록</th>
                                        <th class="text-left p-3">가입일</th>
                                        <th class="text-left p-3">작업</th>
                                    </tr>
                                </thead>
                                <tbody id="usersTableBody">
                                    <tr><td colspan="7" class="text-center p-4">로딩 중...</td></tr>
                                </tbody>
                            </table>
                        </div>
                        
                        <div id="usersPagination" class="flex justify-center mt-6 gap-2"></div>
                    </div>
                </div>
            </div>

            <!-- 사주 기록 관리 섹션 -->
            <div id="section-saju" class="section hidden">
                <div class="p-8">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-3xl font-bold">
                            <i class="fas fa-book mr-2"></i>사주 기록 관리
                        </h2>
                        <button onclick="loadSajuRecords()" class="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
                            <i class="fas fa-sync-alt mr-2"></i>새로고침
                        </button>
                    </div>

                    <div class="card">
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="border-b">
                                        <th class="text-left p-3">ID</th>
                                        <th class="text-left p-3">이름</th>
                                        <th class="text-left p-3">성별</th>
                                        <th class="text-left p-3">생년월일시</th>
                                        <th class="text-left p-3">사용자</th>
                                        <th class="text-left p-3">생성일</th>
                                        <th class="text-left p-3">작업</th>
                                    </tr>
                                </thead>
                                <tbody id="sajuTableBody">
                                    <tr><td colspan="7" class="text-center p-4">로딩 중...</td></tr>
                                </tbody>
                            </table>
                        </div>
                        
                        <div id="sajuPagination" class="flex justify-center mt-6 gap-2"></div>
                    </div>
                </div>
            </div>

            <!-- 시스템 관리 섹션 -->
            <div id="section-system" class="section hidden">
                <div class="p-8">
                    <h2 class="text-3xl font-bold mb-6">
                        <i class="fas fa-cog mr-2"></i>시스템 관리
                    </h2>

                    <div class="card mb-6">
                        <h3 class="text-xl font-semibold mb-4">데이터베이스 정보</h3>
                        <div id="dbInfo" class="text-sm">
                            <p>로딩 중...</p>
                        </div>
                    </div>

                    <div class="card">
                        <h3 class="text-xl font-semibold mb-4">테이블 목록</h3>
                        <div id="tablesInfo" class="overflow-x-auto">
                            <p>로딩 중...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script>
            const API_BASE = '/api/admin';
            let token = localStorage.getItem('adminToken');
            let currentUsersPage = 1;
            let currentSajuPage = 1;

            // 사이드바 토글 (모바일)
            function toggleSidebar() {
                const sidebar = document.getElementById('sidebar');
                const overlay = document.getElementById('sidebarOverlay');
                sidebar.classList.toggle('active');
                overlay.classList.toggle('active');
            }

            // 권한 확인
            function checkAuth() {
                if (!token) {
                    window.location.href = '/admin/login';
                    return false;
                }
                const user = JSON.parse(localStorage.getItem('adminUser') || '{}');
                if (user.role !== 'admin') {
                    alert('관리자 권한이 필요합니다.');
                    window.location.href = '/admin/login';
                    return false;
                }
                document.getElementById('adminName').textContent = user.name || user.email;
                return true;
            }

            // API 호출 헬퍼
            async function apiCall(endpoint, options = {}) {
                try {
                    const response = await axios({
                        url: API_BASE + endpoint,
                        headers: {
                            'Authorization': 'Bearer ' + token,
                            'Content-Type': 'application/json'
                        },
                        ...options
                    });
                    return response.data;
                } catch (error) {
                    if (error.response?.status === 401 || error.response?.status === 403) {
                        alert('인증이 만료되었습니다. 다시 로그인해주세요.');
                        logout();
                    }
                    throw error;
                }
            }

            // 섹션 전환
            function showSection(section) {
                document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
                document.getElementById('section-' + section).classList.remove('hidden');
                
                document.querySelectorAll('.sidebar-link').forEach(link => {
                    link.classList.remove('active');
                });
                document.querySelector('[data-section="' + section + '"]').classList.add('active');

                // 모바일에서 사이드바 닫기
                if (window.innerWidth <= 768) {
                    const sidebar = document.getElementById('sidebar');
                    const overlay = document.getElementById('sidebarOverlay');
                    sidebar.classList.remove('active');
                    overlay.classList.remove('active');
                }

                if (section === 'dashboard') loadDashboard();
                else if (section === 'users') loadUsers();
                else if (section === 'saju') loadSajuRecords();
                else if (section === 'system') loadSystem();
            }

            // 대시보드 로드
            async function loadDashboard() {
                try {
                    const data = await apiCall('/dashboard');
                    
                    document.getElementById('totalUsers').textContent = data.data.totalUsers;
                    document.getElementById('totalSaju').textContent = data.data.totalSaju;
                    document.getElementById('recentUsers').textContent = data.data.recentUsers;
                    document.getElementById('recentSaju').textContent = data.data.recentSaju;

                    // 차트 그리기
                    renderUsersChart(data.data.dailyUsers);
                    renderSajuChart(data.data.dailySaju);
                } catch (error) {
                    console.error('Dashboard load error:', error);
                }
            }

            // 사용자 차트
            let usersChart;
            function renderUsersChart(data) {
                const ctx = document.getElementById('usersChart');
                if (usersChart) usersChart.destroy();
                
                const dates = data.map(d => d.date).reverse();
                const counts = data.map(d => d.count).reverse();
                
                usersChart = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: dates,
                        datasets: [{
                            label: '가입자 수',
                            data: counts,
                            borderColor: '#667eea',
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true
                    }
                });
            }

            // 사주 차트
            let sajuChart;
            function renderSajuChart(data) {
                const ctx = document.getElementById('sajuChart');
                if (sajuChart) sajuChart.destroy();
                
                const dates = data.map(d => d.date).reverse();
                const counts = data.map(d => d.count).reverse();
                
                sajuChart = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: dates,
                        datasets: [{
                            label: '사주 기록 수',
                            data: counts,
                            borderColor: '#764ba2',
                            backgroundColor: 'rgba(118, 75, 162, 0.1)',
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true
                    }
                });
            }

            // 사용자 목록 로드
            async function loadUsers(page = 1) {
                currentUsersPage = page;
                try {
                    const data = await apiCall('/users?page=' + page + '&limit=20');
                    const tbody = document.getElementById('usersTableBody');
                    
                    if (data.data.users.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="7" class="text-center p-4">데이터가 없습니다.</td></tr>';
                        return;
                    }
                    
                    tbody.innerHTML = data.data.users.map(user => \`
                        <tr class="table-row border-b">
                            <td class="p-3">\${user.id}</td>
                            <td class="p-3">\${user.email}</td>
                            <td class="p-3">\${user.name || '-'}</td>
                            <td class="p-3">
                                <span class="px-2 py-1 rounded text-xs \${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}">
                                    \${user.role === 'admin' ? '관리자' : '사용자'}
                                </span>
                            </td>
                            <td class="p-3">\${user.saju_count || 0}개</td>
                            <td class="p-3">\${new Date(user.created_at).toLocaleDateString()}</td>
                            <td class="p-3">
                                <button onclick="viewUser(\${user.id})" class="text-blue-600 hover:text-blue-800 mr-2">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button onclick="deleteUser(\${user.id})" class="text-red-600 hover:text-red-800">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    \`).join('');

                    // 페이지네이션
                    renderPagination('usersPagination', data.data.pagination, loadUsers);
                } catch (error) {
                    console.error('Load users error:', error);
                }
            }

            // 사주 기록 로드
            async function loadSajuRecords(page = 1) {
                currentSajuPage = page;
                try {
                    const data = await apiCall('/saju-records?page=' + page + '&limit=20');
                    const tbody = document.getElementById('sajuTableBody');
                    
                    if (data.data.records.length === 0) {
                        tbody.innerHTML = '<tr><td colspan="7" class="text-center p-4">데이터가 없습니다.</td></tr>';
                        return;
                    }
                    
                    // 시진 매핑
                    const timeTypeMap = {
                        0: '자시(子時, 23:30-01:30)',
                        1: '축시(丑時, 01:30-03:30)',
                        2: '인시(寅時, 03:30-05:30)',
                        3: '묘시(卯時, 05:30-07:30)',
                        4: '진시(辰時, 07:30-09:30)',
                        5: '사시(巳時, 09:30-11:30)',
                        6: '오시(午時, 11:30-13:30)',
                        7: '미시(未時, 13:30-15:30)',
                        8: '신시(申時, 15:30-17:30)',
                        9: '유시(酉時, 17:30-19:30)',
                        10: '술시(戌時, 19:30-21:30)',
                        11: '해시(亥時, 21:30-23:30)',
                        99: '시간 모름'
                    };
                    
                    tbody.innerHTML = data.data.records.map(record => {
                        // 생년월일시 포맷
                        const birthDate = \`\${record.birth_year}-\${String(record.birth_month).padStart(2,'0')}-\${String(record.birth_day).padStart(2,'0')}\`;
                        const birthTime = record.time_type !== null && record.time_type !== undefined 
                            ? timeTypeMap[record.time_type] || '시간 모름'
                            : '시간 모름';
                        const birthDateTime = \`\${birthDate}<br><small style="color:#6b7280;">\${birthTime}</small>\`;
                        
                        return \`
                        <tr class="table-row border-b">
                            <td class="p-3">\${record.id}</td>
                            <td class="p-3">\${record.name}</td>
                            <td class="p-3">\${record.gender === 'male' ? '남자' : '여자'}</td>
                            <td class="p-3">\${birthDateTime}</td>
                            <td class="p-3">\${record.user_email || '-'}</td>
                            <td class="p-3">\${new Date(record.created_at).toLocaleDateString()}</td>
                            <td class="p-3">
                                <button onclick="viewSajuRecord(\${record.id})" class="text-blue-600 hover:text-blue-800 mr-2">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button onclick="deleteSajuRecord(\${record.id})" class="text-red-600 hover:text-red-800">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                        \`;
                    }).join('');

                    // 페이지네이션
                    renderPagination('sajuPagination', data.data.pagination, loadSajuRecords);
                } catch (error) {
                    console.error('Load saju records error:', error);
                }
            }

            // 시스템 정보 로드
            async function loadSystem() {
                try {
                    const data = await apiCall('/system');
                    
                    document.getElementById('dbInfo').innerHTML = \`
                        <p><strong>타임스탬프:</strong> \${new Date(data.data.timestamp).toLocaleString()}</p>
                    \`;

                    const tables = data.data.tables;
                    document.getElementById('tablesInfo').innerHTML = \`
                        <table class="w-full text-sm">
                            <thead>
                                <tr class="border-b">
                                    <th class="text-left p-2">테이블 이름</th>
                                    <th class="text-left p-2">스키마</th>
                                </tr>
                            </thead>
                            <tbody>
                                \${tables.map(t => \`
                                    <tr class="border-b">
                                        <td class="p-2 font-semibold">\${t.name}</td>
                                        <td class="p-2"><code class="text-xs">\${t.sql}</code></td>
                                    </tr>
                                \`).join('')}
                            </tbody>
                        </table>
                    \`;
                } catch (error) {
                    console.error('Load system error:', error);
                }
            }

            // 페이지네이션 렌더링
            function renderPagination(elementId, pagination, callback) {
                const container = document.getElementById(elementId);
                const pages = [];
                
                for (let i = 1; i <= pagination.totalPages; i++) {
                    pages.push(\`
                        <button onclick="\${callback.name}(\${i})" 
                                class="px-3 py-1 rounded \${i === pagination.page ? 'bg-purple-600 text-white' : 'bg-gray-200 hover:bg-gray-300'}">
                            \${i}
                        </button>
                    \`);
                }
                
                container.innerHTML = pages.join('');
            }

            // 사용자 삭제
            async function deleteUser(id) {
                if (!confirm('정말로 이 사용자를 삭제하시겠습니까? 모든 사주 기록도 함께 삭제됩니다.')) return;
                
                try {
                    await apiCall('/users/' + id, { method: 'DELETE' });
                    alert('사용자가 삭제되었습니다.');
                    loadUsers(currentUsersPage);
                } catch (error) {
                    alert('삭제에 실패했습니다: ' + (error.response?.data?.error || error.message));
                }
            }

            // 사주 기록 삭제
            async function deleteSajuRecord(id) {
                if (!confirm('정말로 이 사주 기록을 삭제하시겠습니까?')) return;
                
                try {
                    await apiCall('/saju-records/' + id, { method: 'DELETE' });
                    alert('사주 기록이 삭제되었습니다.');
                    loadSajuRecords(currentSajuPage);
                } catch (error) {
                    alert('삭제에 실패했습니다: ' + (error.response?.data?.error || error.message));
                }
            }

            // 사용자 상세 보기
            async function viewUser(id) {
                try {
                    const data = await apiCall('/users/' + id);
                    const user = data.data.user;
                    const records = data.data.sajuRecords;
                    
                    alert(\`사용자 정보:\\n\\nID: \${user.id}\\n이메일: \${user.email}\\n이름: \${user.name || '-'}\\n역할: \${user.role}\\n가입일: \${new Date(user.created_at).toLocaleString()}\\n\\n사주 기록: \${records.length}개\`);
                } catch (error) {
                    alert('조회에 실패했습니다.');
                }
            }

            // 사주 기록 상세 보기
            async function viewSajuRecord(id) {
                try {
                    const data = await apiCall('/saju-records/' + id);
                    const record = data.data;
                    
                    // 시진 매핑
                    const timeTypeMap = {
                        0: '자시(子時, 23:30-01:30)',
                        1: '축시(丑時, 01:30-03:30)',
                        2: '인시(寅時, 03:30-05:30)',
                        3: '묘시(卯時, 05:30-07:30)',
                        4: '진시(辰時, 07:30-09:30)',
                        5: '사시(巳時, 09:30-11:30)',
                        6: '오시(午時, 11:30-13:30)',
                        7: '미시(未時, 13:30-15:30)',
                        8: '신시(申時, 15:30-17:30)',
                        9: '유시(酉時, 17:30-19:30)',
                        10: '술시(戌時, 19:30-21:30)',
                        11: '해시(亥時, 21:30-23:30)',
                        99: '시간 모름'
                    };
                    
                    const birthTime = record.time_type !== null && record.time_type !== undefined 
                        ? timeTypeMap[record.time_type] || '시간 모름'
                        : '시간 모름';
                    
                    const calendarType = record.calendar_type === 'solar' ? '양력' : '음력';
                    
                    alert(\`사주 기록 정보:\\n\\nID: \${record.id}\\n이름: \${record.name}\\n성별: \${record.gender === 'male' ? '남자' : '여자'}\\n달력: \${calendarType}\\n생년월일: \${record.birth_year}년 \${record.birth_month}월 \${record.birth_day}일\\n생시: \${birthTime}\\n생성일: \${new Date(record.created_at).toLocaleString()}\`);
                } catch (error) {
                    alert('조회에 실패했습니다.');
                }
            }

            // 로그아웃
            function logout() {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminUser');
                window.location.href = '/admin/login';
            }

            // 초기화
            if (checkAuth()) {
                loadDashboard();
            }
        </script>
    </body>
    </html>
  `);
});

export default app;
