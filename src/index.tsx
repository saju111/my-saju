import { Hono } from 'hono';
import api from './routes/api';

const app = new Hono();

// API 라우트
app.route('/api', api);

// 메인 페이지
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>사주 명리학 - 사주팔자 풀이</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
          body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          .card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
          }
          .pillar {
            border: 2px solid #667eea;
            border-radius: 8px;
            padding: 1rem;
            background: linear-gradient(to bottom, #f8f9ff, #ffffff);
          }
          .stem {
            font-size: 2rem;
            font-weight: bold;
            color: #667eea;
          }
          .branch {
            font-size: 2rem;
            font-weight: bold;
            color: #764ba2;
          }
          .element-badge {
            display: inline-block;
            padding: 0.25rem 0.75rem;
            border-radius: 9999px;
            font-size: 0.875rem;
            font-weight: 600;
          }
          .element-목 { background-color: #10b981; color: white; }
          .element-화 { background-color: #ef4444; color: white; }
          .element-토 { background-color: #f59e0b; color: white; }
          .element-금 { background-color: #d1d5db; color: #1f2937; }
          .element-수 { background-color: #3b82f6; color: white; }
        </style>
    </head>
    <body class="p-4">
        <div class="max-w-6xl mx-auto">
            <!-- 헤더 -->
            <div class="text-center mb-8 mt-4">
                <h1 class="text-4xl font-bold text-white mb-2">
                    <i class="fas fa-yin-yang mr-2"></i>
                    사주 명리학
                </h1>
                <p class="text-white text-lg">사주팔자로 당신의 운명을 알아보세요</p>
            </div>

            <!-- 입력 폼 -->
            <div class="card rounded-lg shadow-2xl p-8 mb-6">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                    <i class="fas fa-user-circle mr-2"></i>
                    정보 입력
                </h2>
                <form id="sajuForm" class="space-y-6">
                    <!-- 이름 및 성별 -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-signature mr-1"></i> 이름
                            </label>
                            <input type="text" id="name" placeholder="이름을 입력하세요" 
                                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-venus-mars mr-1"></i> 성별
                            </label>
                            <div class="flex gap-4 pt-2">
                                <label class="inline-flex items-center cursor-pointer">
                                    <input type="radio" name="gender" value="male" checked 
                                           class="w-4 h-4 text-blue-600 focus:ring-2 focus:ring-blue-500">
                                    <span class="ml-2 text-gray-700">남성 <i class="fas fa-mars text-blue-600"></i></span>
                                </label>
                                <label class="inline-flex items-center cursor-pointer">
                                    <input type="radio" name="gender" value="female" 
                                           class="w-4 h-4 text-pink-600 focus:ring-2 focus:ring-pink-500">
                                    <span class="ml-2 text-gray-700">여성 <i class="fas fa-venus text-pink-600"></i></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- 음력/양력 구분 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-calendar-check mr-1"></i> 달력 구분
                        </label>
                        <div class="flex gap-4">
                            <label class="inline-flex items-center cursor-pointer">
                                <input type="radio" name="calendarType" value="solar" checked 
                                       class="w-4 h-4 text-purple-600 focus:ring-2 focus:ring-purple-500">
                                <span class="ml-2 text-gray-700">양력 <i class="fas fa-sun text-yellow-500"></i></span>
                            </label>
                            <label class="inline-flex items-center cursor-pointer">
                                <input type="radio" name="calendarType" value="lunar" 
                                       class="w-4 h-4 text-purple-600 focus:ring-2 focus:ring-purple-500">
                                <span class="ml-2 text-gray-700">음력 <i class="fas fa-moon text-indigo-600"></i></span>
                            </label>
                        </div>
                    </div>

                    <!-- 생년월일 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-birthday-cake mr-1"></i> 생년월일
                        </label>
                        <div class="grid grid-cols-3 gap-4">
                            <div>
                                <input type="number" id="year" placeholder="년 (예: 1990)" 
                                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                       min="1900" max="2100" required>
                            </div>
                            <div>
                                <input type="number" id="month" placeholder="월 (1-12)" 
                                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                       min="1" max="12" required>
                            </div>
                            <div>
                                <input type="number" id="day" placeholder="일 (1-31)" 
                                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                       min="1" max="31" required>
                            </div>
                        </div>
                    </div>

                    <!-- 시간 (지지) -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-clock mr-1"></i> 태어난 시간
                        </label>
                        <select id="timeType" 
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                            <option value="0">자시(子時) - 23:00~01:00</option>
                            <option value="1">축시(丑時) - 01:00~03:00</option>
                            <option value="2">인시(寅時) - 03:00~05:00</option>
                            <option value="3">묘시(卯時) - 05:00~07:00</option>
                            <option value="4">진시(辰時) - 07:00~09:00</option>
                            <option value="5">사시(巳時) - 09:00~11:00</option>
                            <option value="6" selected>오시(午時) - 11:00~13:00</option>
                            <option value="7">미시(未時) - 13:00~15:00</option>
                            <option value="8">신시(申時) - 15:00~17:00</option>
                            <option value="9">유시(酉時) - 17:00~19:00</option>
                            <option value="10">술시(戌時) - 19:00~21:00</option>
                            <option value="11">해시(亥時) - 21:00~23:00</option>
                        </select>
                        <p class="mt-2 text-xs text-gray-500">
                            <i class="fas fa-info-circle mr-1"></i>
                            시간을 모르시면 가장 비슷한 시간대를 선택해주세요
                        </p>
                    </div>

                    <button type="submit" 
                            class="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition duration-300 shadow-lg">
                        <i class="fas fa-star mr-2"></i>
                        사주 풀이하기
                    </button>
                </form>
            </div>

            <!-- 로딩 -->
            <div id="loading" class="hidden text-center py-8">
                <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
                <p class="text-white mt-4">사주를 계산하고 있습니다...</p>
            </div>

            <!-- 결과 -->
            <div id="result" class="hidden"></div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script>
          const form = document.getElementById('sajuForm');
          const loading = document.getElementById('loading');
          const result = document.getElementById('result');

          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const gender = document.querySelector('input[name="gender"]:checked').value;
            const calendarType = document.querySelector('input[name="calendarType"]:checked').value;
            const year = document.getElementById('year').value;
            const month = document.getElementById('month').value;
            const day = document.getElementById('day').value;
            const timeType = document.getElementById('timeType').value;
            
            // 로딩 표시
            loading.classList.remove('hidden');
            result.classList.add('hidden');
            
            try {
              const response = await axios.post('/api/calculate', {
                name: name,
                gender: gender,
                calendarType: calendarType,
                year: parseInt(year),
                month: parseInt(month),
                day: parseInt(day),
                timeType: parseInt(timeType),
                isLeapMonth: false
              });
              
              if (response.data.success) {
                displayResult(response.data.data);
              } else {
                alert(response.data.error || '오류가 발생했습니다.');
              }
            } catch (error) {
              console.error('Error:', error);
              alert(error.response?.data?.error || '사주 계산 중 오류가 발생했습니다.');
            } finally {
              loading.classList.add('hidden');
            }
          });

          function displayResult(data) {
            const { saju, elements, tenGods, personality, seasonal, astronomyInfo, personalInfo } = data;
            
            // 입춘 정보
            let ipchunWarning = '';
            if (saju.isBeforeIpchun) {
              ipchunWarning = \`
                <div class="mt-2 text-center text-xs bg-yellow-50 rounded-lg p-2">
                  <i class="fas fa-exclamation-triangle mr-1 text-yellow-600"></i>
                  <span class="text-yellow-800">
                    입춘(立春) 이전 출생으로 전년도 기준으로 계산되었습니다
                  </span>
                </div>
              \`;
            }
            
            // 개인 정보 카드
            const genderIcon = personalInfo.gender === 'male' ? 
              '<i class="fas fa-mars text-blue-600"></i>' : 
              '<i class="fas fa-venus text-pink-600"></i>';
            const genderText = personalInfo.gender === 'male' ? '남성' : '여성';
            
            result.innerHTML = \`
              <!-- 개인 정보 -->
              <div class="card rounded-lg shadow-2xl p-6 mb-6">
                <h3 class="text-xl font-bold text-gray-800 mb-4">
                  <i class="fas fa-user-circle mr-2"></i>
                  개인 정보
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- 기본 정보 -->
                  <div class="space-y-3">
                    <div class="flex items-center">
                      <span class="text-sm text-gray-500 w-20">이름</span>
                      <span class="text-lg font-bold text-gray-800">
                        \${personalInfo.name || '무명'}
                      </span>
                    </div>
                    <div class="flex items-center">
                      <span class="text-sm text-gray-500 w-20">성별</span>
                      <span class="text-lg font-semibold text-gray-700">
                        \${genderIcon} \${genderText}
                      </span>
                    </div>
                  </div>

                  <!-- 날짜 정보 -->
                  <div class="space-y-3">
                    <!-- 양력 -->
                    <div class="bg-yellow-50 rounded-lg p-3">
                      <div class="flex items-center mb-1">
                        <i class="fas fa-sun text-yellow-500 mr-2"></i>
                        <span class="text-sm font-semibold text-yellow-800">양력 (Solar)</span>
                      </div>
                      <div class="text-base font-bold text-gray-800">
                        \${personalInfo.solarDate.year}년 \${personalInfo.solarDate.month}월 \${personalInfo.solarDate.day}일
                      </div>
                      <div class="text-sm text-gray-600 mt-1">
                        \${personalInfo.solarDate.timeBranch}
                      </div>
                    </div>

                    <!-- 음력 -->
                    \${personalInfo.lunarDate ? \`
                      <div class="bg-indigo-50 rounded-lg p-3">
                        <div class="flex items-center mb-1">
                          <i class="fas fa-moon text-indigo-600 mr-2"></i>
                          <span class="text-sm font-semibold text-indigo-800">음력 (Lunar)</span>
                        </div>
                        <div class="text-base font-bold text-gray-800">
                          \${personalInfo.lunarDate.year}년 \${personalInfo.lunarDate.month}월 \${personalInfo.lunarDate.day}일
                          \${personalInfo.lunarDate.isLeapMonth ? '<span class="text-xs text-indigo-600">(윤달)</span>' : ''}
                        </div>
                        <div class="text-sm text-gray-600 mt-1">
                          \${personalInfo.lunarDate.timeBranch}
                        </div>
                      </div>
                    \` : ''}
                  </div>
                </div>
                
                <!-- 입력 정보 표시 -->
                <div class="mt-4 pt-4 border-t border-gray-200">
                  <div class="text-xs text-gray-500">
                    <i class="fas fa-info-circle mr-1"></i>
                    입력: \${personalInfo.inputCalendarType === 'solar' ? 
                      '<i class="fas fa-sun text-yellow-500"></i> 양력' : 
                      '<i class="fas fa-moon text-indigo-600"></i> 음력'} 
                    \${personalInfo.inputDate.year}년 \${personalInfo.inputDate.month}월 \${personalInfo.inputDate.day}일 \${personalInfo.inputDate.timeBranch}
                  </div>
                </div>
              </div>

              <!-- 사주팔자 -->
              <div class="card rounded-lg shadow-2xl p-8 mb-6">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                  <i class="fas fa-yin-yang mr-2"></i>
                  사주팔자 (四柱八字)
                </h2>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <!-- 시주 -->
                  <div class="pillar">
                    <div class="text-center mb-2 text-sm font-semibold text-gray-600">時柱 (시)</div>
                    <div class="text-center stem">\${saju.hourStem}</div>
                    <div class="text-center branch">\${saju.hourBranch}</div>
                    <div class="text-center mt-2 text-xs text-gray-500">\${tenGods.hour.stem}</div>
                  </div>
                  
                  <!-- 일주 -->
                  <div class="pillar bg-gradient-to-b from-yellow-50 to-white border-yellow-500">
                    <div class="text-center mb-2 text-sm font-semibold text-yellow-700">日柱 (일) ⭐</div>
                    <div class="text-center stem">\${saju.dayStem}</div>
                    <div class="text-center branch">\${saju.dayBranch}</div>
                    <div class="text-center mt-2 text-xs text-gray-500">일주 (나)</div>
                  </div>
                  
                  <!-- 월주 -->
                  <div class="pillar">
                    <div class="text-center mb-2 text-sm font-semibold text-gray-600">月柱 (월)</div>
                    <div class="text-center stem">\${saju.monthStem}</div>
                    <div class="text-center branch">\${saju.monthBranch}</div>
                    <div class="text-center mt-2 text-xs text-gray-500">\${tenGods.month.stem}</div>
                  </div>
                  
                  <!-- 연주 -->
                  <div class="pillar">
                    <div class="text-center mb-2 text-sm font-semibold text-gray-600">年柱 (년)</div>
                    <div class="text-center stem">\${saju.yearStem}</div>
                    <div class="text-center branch">\${saju.yearBranch}</div>
                    <div class="text-center mt-2 text-xs text-gray-500">\${tenGods.year.stem}</div>
                  </div>
                </div>
                <div class="mt-4 text-center text-sm text-gray-600">
                  <i class="fas fa-paw mr-1"></i>
                  띠: \${seasonal.zodiacAnimal}띠 | 
                  <i class="fas fa-leaf mr-1"></i>
                  출생 계절: \${seasonal.birthSeason}
                </div>
                \${ipchunWarning}
              </div>

              <!-- 오행 분석 -->
              <div class="card rounded-lg shadow-2xl p-8 mb-6">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                  <i class="fas fa-circle-notch mr-2"></i>
                  오행 분석 (五行)
                </h2>
                <div class="grid grid-cols-5 gap-4 mb-6">
                  \${Object.entries(elements.elements).map(([element, count]) => \`
                    <div class="text-center">
                      <div class="element-badge element-\${element} text-lg mb-2">\${element}</div>
                      <div class="text-2xl font-bold text-gray-800">\${count}</div>
                      <div class="text-xs text-gray-500">점</div>
                    </div>
                  \`).join('')}
                </div>
                <div class="bg-gray-50 rounded-lg p-4">
                  <div class="mb-2">
                    <span class="font-semibold text-gray-700">가장 강한 오행:</span>
                    <span class="element-badge element-\${elements.strongestElement} ml-2">
                      \${elements.strongestElement}
                    </span>
                  </div>
                  <div class="mb-2">
                    <span class="font-semibold text-gray-700">가장 약한 오행:</span>
                    <span class="element-badge element-\${elements.weakestElement} ml-2">
                      \${elements.weakestElement}
                    </span>
                  </div>
                  <div>
                    <span class="font-semibold text-gray-700">오행 균형:</span>
                    <span class="ml-2 text-gray-600">\${elements.balance}</span>
                  </div>
                </div>
              </div>

              <!-- 성격 분석 -->
              <div class="card rounded-lg shadow-2xl p-8 mb-6">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                  <i class="fas fa-user mr-2"></i>
                  성격 분석 (일간 기준)
                </h2>
                <div class="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6">
                  <div class="text-lg text-gray-700 leading-relaxed">
                    \${personality}
                  </div>
                </div>
              </div>

              <!-- 십성 -->
              <div class="card rounded-lg shadow-2xl p-8">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                  <i class="fas fa-star mr-2"></i>
                  십성 분석 (十星)
                </h2>
                <div class="bg-gray-50 rounded-lg p-6">
                  <p class="text-sm text-gray-600 mb-4">
                    십성은 일간(日干)을 기준으로 다른 간지와의 관계를 나타냅니다.
                  </p>
                  <div class="space-y-3">
                    <div class="flex items-center">
                      <span class="font-semibold text-gray-700 w-20">연주:</span>
                      <span class="text-gray-600">\${tenGods.year.stem} / \${tenGods.year.branch}</span>
                    </div>
                    <div class="flex items-center">
                      <span class="font-semibold text-gray-700 w-20">월주:</span>
                      <span class="text-gray-600">\${tenGods.month.stem} / \${tenGods.month.branch}</span>
                    </div>
                    <div class="flex items-center">
                      <span class="font-semibold text-gray-700 w-20">일주:</span>
                      <span class="text-gray-600 font-bold">일주 (본인)</span>
                    </div>
                    <div class="flex items-center">
                      <span class="font-semibold text-gray-700 w-20">시주:</span>
                      <span class="text-gray-600">\${tenGods.hour.stem} / \${tenGods.hour.branch}</span>
                    </div>
                  </div>
                </div>
              </div>
            \`;
            
            result.classList.remove('hidden');
            result.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        </script>
    </body>
    </html>
  `);
});

export default app;
