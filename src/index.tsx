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
            background: #f5f5f5;
            font-family: 'Malgun Gothic', sans-serif;
          }
          .card {
            background: white;
          }
          
          /* 사주팔자 테이블 스타일 */
          .saju-table {
            width: 100%;
            border-collapse: collapse;
            background: white;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          }
          .saju-table th, .saju-table td {
            border: 1px solid #d1d5db;
            padding: 12px 8px;
            text-align: center;
            vertical-align: top;
          }
          .saju-table th {
            background-color: #f9fafb;
            font-weight: 600;
            color: #374151;
            font-size: 0.875rem;
          }
          .saju-header {
            background-color: #e5e7eb;
            font-weight: bold;
            font-size: 0.875rem;
          }
          
          /* 천간/지지 스타일 */
          .pillar-stem, .pillar-branch {
            font-size: 1.5rem;
            font-weight: bold;
            margin: 4px 0;
          }
          
          /* 오행 색상 */
          .element-wood { color: #3B82F6; } /* 목 - 파랑 */
          .element-fire { color: #EF4444; } /* 화 - 빨강 */
          .element-earth { color: #92400E; } /* 토 - 갈색 */
          .element-metal { color: #6B7280; } /* 금 - 회색 */
          .element-water { color: #1F2937; } /* 수 - 검정 */
          
          /* 십성 스타일 */
          .ten-god {
            font-size: 0.75rem;
            color: #374151;
            margin: 2px 0;
          }
          .ten-god-highlight {
            color: #DC2626;
          }
          
          /* 지장간 스타일 */
          .hidden-stems {
            font-size: 0.75rem;
            color: #6B7280;
            margin-top: 4px;
          }
          
          /* 12운성 스타일 */
          .twelve-fortune {
            font-size: 0.75rem;
            color: #059669;
            font-weight: 600;
          }
          
          /* 일주 강조 */
          .day-pillar {
            background-color: #FEF3C7 !important;
          }
        </style>
    </head>
    <body class="p-4">
        <div class="max-w-7xl mx-auto">
            <!-- 헤더 -->
            <div class="text-center mb-6 mt-4">
                <h1 class="text-3xl font-bold text-gray-800 mb-2">
                    <i class="fas fa-yin-yang mr-2"></i>
                    사주 명리학
                </h1>
                <p class="text-gray-600 text-base">사주팔자로 당신의 운명을 알아보세요</p>
            </div>

            <!-- 입력 폼 -->
            <div class="card rounded-lg shadow-lg p-6 mb-6">
                <h2 class="text-xl font-bold mb-4 text-gray-800">
                    <i class="fas fa-user-circle mr-2"></i>
                    정보 입력
                </h2>
                <form id="sajuForm" class="space-y-4">
                    <!-- 이름 및 성별 -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">
                                <i class="fas fa-signature mr-1"></i> 이름
                            </label>
                            <input type="text" id="name" placeholder="이름을 입력하세요" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">
                                <i class="fas fa-venus-mars mr-1"></i> 성별
                            </label>
                            <div class="flex gap-4 pt-2">
                                <label class="inline-flex items-center cursor-pointer">
                                    <input type="radio" name="gender" value="male" checked 
                                           class="w-4 h-4 text-blue-600">
                                    <span class="ml-2 text-gray-700">남성 <i class="fas fa-mars text-blue-600"></i></span>
                                </label>
                                <label class="inline-flex items-center cursor-pointer">
                                    <input type="radio" name="gender" value="female" 
                                           class="w-4 h-4 text-pink-600">
                                    <span class="ml-2 text-gray-700">여성 <i class="fas fa-venus text-pink-600"></i></span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <!-- 음력/양력 구분 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">
                            <i class="fas fa-calendar-check mr-1"></i> 달력 구분
                        </label>
                        <div class="flex gap-4">
                            <label class="inline-flex items-center cursor-pointer">
                                <input type="radio" name="calendarType" value="solar" checked 
                                       class="w-4 h-4 text-blue-600">
                                <span class="ml-2 text-gray-700">양력 <i class="fas fa-sun text-yellow-500"></i></span>
                            </label>
                            <label class="inline-flex items-center cursor-pointer">
                                <input type="radio" name="calendarType" value="lunar" 
                                       class="w-4 h-4 text-blue-600">
                                <span class="ml-2 text-gray-700">음력 <i class="fas fa-moon text-indigo-600"></i></span>
                            </label>
                        </div>
                    </div>

                    <!-- 생년월일 -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">
                            <i class="fas fa-birthday-cake mr-1"></i> 생년월일
                        </label>
                        <div class="grid grid-cols-3 gap-3">
                            <input type="number" id="year" placeholder="년 (예: 1990)" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                   min="1900" max="2100" required>
                            <input type="number" id="month" placeholder="월 (1-12)" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                   min="1" max="12" required>
                            <input type="number" id="day" placeholder="일 (1-31)" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                   min="1" max="31" required>
                        </div>
                    </div>

                    <!-- 시간 (지지) -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">
                            <i class="fas fa-clock mr-1"></i> 태어난 시간
                        </label>
                        <select id="timeType" 
                                class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500">
                            <option value="-1">시간 모름 (시주 계산 불가)</option>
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
                        <p class="mt-1 text-xs text-gray-500">
                            <i class="fas fa-info-circle mr-1"></i>
                            시간을 모르시면 '시간 모름'을 선택하세요 (시주는 표시되지 않습니다)
                        </p>
                    </div>
                            <option value="7">미시(未時) - 13:00~15:00</option>
                            <option value="8">신시(申時) - 15:00~17:00</option>
                            <option value="9">유시(酉時) - 17:00~19:00</option>
                            <option value="10">술시(戌時) - 19:00~21:00</option>
                            <option value="11">해시(亥時) - 21:00~23:00</option>
                        </select>
                        <p class="mt-1 text-xs text-gray-500">
                            <i class="fas fa-info-circle mr-1"></i>
                            시간을 모르시면 가장 비슷한 시간대를 선택해주세요
                        </p>
                    </div>

                    <button type="submit" 
                            class="w-full bg-blue-600 text-white py-2.5 rounded font-semibold hover:bg-blue-700 transition">
                        <i class="fas fa-star mr-2"></i>
                        사주 풀이하기
                    </button>
                </form>
            </div>

            <!-- 로딩 -->
            <div id="loading" class="hidden text-center py-8">
                <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-blue-600"></div>
                <p class="text-gray-700 mt-4">사주를 계산하고 있습니다...</p>
            </div>

            <!-- 결과 -->
            <div id="result" class="hidden"></div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script>
          const form = document.getElementById('sajuForm');
          const loading = document.getElementById('loading');
          const result = document.getElementById('result');

          // 오행 색상 매핑
          const elementColorMap = {
            '목': 'wood',
            '화': 'fire',
            '토': 'earth',
            '금': 'metal',
            '수': 'water'
          };
          
          // 천간/지지에서 오행 추출
          const stemElements = {
            '갑': '목', '을': '목',
            '병': '화', '정': '화',
            '무': '토', '기': '토',
            '경': '금', '신': '금',
            '임': '수', '계': '수'
          };
          const branchElements = {
            '인': '목', '묘': '목',
            '사': '화', '오': '화',
            '진': '토', '술': '토', '축': '토', '미': '토',
            '신': '금', '유': '금',
            '자': '수', '해': '수'
          };
          
          function getElementClass(char) {
            const element = stemElements[char] || branchElements[char];
            return element ? 'element-' + elementColorMap[element] : '';
          }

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
            const { saju, elements, tenGods, hiddenStems, twelveFortunes, daeun, personality, seasonal, astronomyInfo, personalInfo } = data;
            
            // 입춘 정보
            let ipchunWarning = '';
            if (saju.isBeforeIpchun) {
              ipchunWarning = \`
                <div class="mt-2 text-center text-xs bg-yellow-50 rounded p-2 border border-yellow-200">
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
              <div class="card rounded-lg shadow-lg p-6 mb-6">
                <h3 class="text-lg font-bold text-gray-800 mb-3">
                  <i class="fas fa-user-circle mr-2"></i>
                  개인 정보
                </h3>
                <div class="grid grid-cols-1 gap-2 text-sm">
                  <div>
                    <span class="font-semibold">이름:</span> \${personalInfo.name || '무명'} 
                    <span class="ml-2">\${genderIcon} \${genderText}</span>
                  </div>
                  <div>
                    <span class="font-semibold">양력 (Solar):</span> 
                    \${personalInfo.solarDate.year}년 \${personalInfo.solarDate.month}월 \${personalInfo.solarDate.day}일 
                    \${personalInfo.solarDate.timeBranch}
                  </div>
                  \${personalInfo.lunarDate ? \`
                    <div>
                      <span class="font-semibold">음력 (Lunar):</span> 
                      \${personalInfo.lunarDate.year}년 \${personalInfo.lunarDate.month}월 \${personalInfo.lunarDate.day}일 
                      \${personalInfo.lunarDate.isLeapMonth ? '<span class="text-xs text-indigo-600">(윤달)</span>' : ''}
                      \${personalInfo.lunarDate.timeBranch}
                    </div>
                  \` : ''}
                </div>
              </div>

              <!-- 사주팔자 테이블 -->
              <div class="card rounded-lg shadow-lg p-6 mb-6">
                <h2 class="text-xl font-bold mb-4 text-gray-800">
                  <i class="fas fa-yin-yang mr-2"></i>
                  사주팔자 (四柱八字)
                </h2>
                
                <table class="saju-table">
                  <thead>
                    <tr>
                      <th class="saju-header">구분</th>
                      <th class="saju-header">생시(時)</th>
                      <th class="saju-header day-pillar">생일(日)</th>
                      <th class="saju-header">생월(月)</th>
                      <th class="saju-header">생년(年)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <!-- 천간 -->
                    <tr>
                      <th class="saju-header">천간(天干)</th>
                      <td>
                        <div class="pillar-stem \${getElementClass(saju.hourStem)}">\${saju.hourStem}</div>
                      </td>
                      <td class="day-pillar">
                        <div class="pillar-stem \${getElementClass(saju.dayStem)}">\${saju.dayStem}</div>
                      </td>
                      <td>
                        <div class="pillar-stem \${getElementClass(saju.monthStem)}">\${saju.monthStem}</div>
                      </td>
                      <td>
                        <div class="pillar-stem \${getElementClass(saju.yearStem)}">\${saju.yearStem}</div>
                      </td>
                    </tr>
                    
                    <!-- 지지 -->
                    <tr>
                      <th class="saju-header">지지(地支)</th>
                      <td>
                        <div class="pillar-branch \${getElementClass(saju.hourBranch)}">\${saju.hourBranch}</div>
                      </td>
                      <td class="day-pillar">
                        <div class="pillar-branch \${getElementClass(saju.dayBranch)}">\${saju.dayBranch}</div>
                      </td>
                      <td>
                        <div class="pillar-branch \${getElementClass(saju.monthBranch)}">\${saju.monthBranch}</div>
                      </td>
                      <td>
                        <div class="pillar-branch \${getElementClass(saju.yearBranch)}">\${saju.yearBranch}</div>
                      </td>
                    </tr>
                    
                    <!-- 십성 -->
                    <tr>
                      <th class="saju-header">십성(十星)</th>
                      <td>
                        <div class="ten-god">\${tenGods.hour.stem}</div>
                        <div class="ten-god">\${tenGods.hour.branch}</div>
                      </td>
                      <td class="day-pillar">
                        <div class="ten-god">일주(日主)</div>
                        <div class="ten-god">일지</div>
                      </td>
                      <td>
                        <div class="ten-god">\${tenGods.month.stem}</div>
                        <div class="ten-god">\${tenGods.month.branch}</div>
                      </td>
                      <td>
                        <div class="ten-god">\${tenGods.year.stem}</div>
                        <div class="ten-god">\${tenGods.year.branch}</div>
                      </td>
                    </tr>
                    
                    <!-- 지장간 -->
                    <tr>
                      <th class="saju-header">지장간(支藏干)</th>
                      <td>
                        <div class="hidden-stems">\${hiddenStems.hour.join(' ')}</div>
                      </td>
                      <td class="day-pillar">
                        <div class="hidden-stems">\${hiddenStems.day.join(' ')}</div>
                      </td>
                      <td>
                        <div class="hidden-stems">\${hiddenStems.month.join(' ')}</div>
                      </td>
                      <td>
                        <div class="hidden-stems">\${hiddenStems.year.join(' ')}</div>
                      </td>
                    </tr>
                    
                    <!-- 12운성 -->
                    <tr>
                      <th class="saju-header">12운성</th>
                      <td>
                        <div class="twelve-fortune">\${twelveFortunes.hour}</div>
                      </td>
                      <td class="day-pillar">
                        <div class="twelve-fortune">\${twelveFortunes.day}</div>
                      </td>
                      <td>
                        <div class="twelve-fortune">\${twelveFortunes.month}</div>
                      </td>
                      <td>
                        <div class="twelve-fortune">\${twelveFortunes.year}</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
                
                <div class="mt-3 text-center text-sm text-gray-600">
                  <i class="fas fa-paw mr-1"></i>
                  띠: \${seasonal.zodiacAnimal}띠 | 
                  <i class="fas fa-leaf mr-1"></i>
                  출생 계절: \${seasonal.birthSeason}
                </div>
                \${ipchunWarning}
              </div>

              <!-- 오행 분석 -->
              <div class="card rounded-lg shadow-lg p-6 mb-6">
                <h2 class="text-xl font-bold mb-4 text-gray-800">
                  <i class="fas fa-circle-notch mr-2"></i>
                  오행 분석 (五行)
                </h2>
                <div class="grid grid-cols-5 gap-3 mb-4">
                  \${Object.entries(elements.elements).map(([element, count]) => \`
                    <div class="text-center p-3 bg-gray-50 rounded">
                      <div class="text-lg font-bold \${getElementClass(element === '목' ? '갑' : element === '화' ? '병' : element === '토' ? '무' : element === '금' ? '경' : '임')}">\${element}</div>
                      <div class="text-2xl font-bold text-gray-800">\${count}</div>
                      <div class="text-xs text-gray-500">개</div>
                    </div>
                  \`).join('')}
                </div>
                <div class="bg-gray-50 rounded p-3 text-sm">
                  <div class="mb-1">
                    <span class="font-semibold">가장 강한 오행:</span>
                    <span class="ml-2 font-bold \${getElementClass(elements.strongestElement === '목' ? '갑' : elements.strongestElement === '화' ? '병' : elements.strongestElement === '토' ? '무' : elements.strongestElement === '금' ? '경' : '임')}">
                      \${elements.strongestElement}
                    </span>
                  </div>
                  <div class="mb-1">
                    <span class="font-semibold">가장 약한 오행:</span>
                    <span class="ml-2 font-bold \${getElementClass(elements.weakestElement === '목' ? '갑' : elements.weakestElement === '화' ? '병' : elements.weakestElement === '토' ? '무' : elements.weakestElement === '금' ? '경' : '임')}">
                      \${elements.weakestElement}
                    </span>
                  </div>
                  <div>
                    <span class="font-semibold">균형:</span>
                    <span class="ml-2">\${elements.balance}</span>
                  </div>
                </div>
              </div>

              <!-- 성격 분석 -->
              <div class="card rounded-lg shadow-lg p-6 mb-6">
                <h2 class="text-xl font-bold mb-4 text-gray-800">
                  <i class="fas fa-user-check mr-2"></i>
                  성격 분석
                </h2>
                <p class="text-gray-700 leading-relaxed">\${personality}</p>
              </div>

              <!-- 대운 (大運) -->
              \${daeun ? \`
                <div class="card rounded-lg shadow-lg p-6 mb-6">
                  <h2 class="text-xl font-bold mb-4 text-gray-800">
                    <i class="fas fa-chart-line mr-2"></i>
                    대운 (大運) - 10년 주기 운세
                  </h2>
                  <div class="mb-3 text-sm text-gray-600">
                    <span class="font-semibold">대운 시작:</span> \${daeun.startAge}세부터 | 
                    <span class="font-semibold">운행 방향:</span> \${daeun.direction}
                  </div>
                  <div class="overflow-x-auto">
                    <table class="saju-table">
                      <thead>
                        <tr>
                          <th>나이</th>
                          \${daeun.pillars.map(p => \`<th>\${p.age}세~\${p.age + 9}세</th>\`).join('')}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th class="saju-header">천간</th>
                          \${daeun.pillars.map(p => \`
                            <td>
                              <div class="pillar-stem \${getElementClass(p.stem)}">\${p.stem}</div>
                            </td>
                          \`).join('')}
                        </tr>
                        <tr>
                          <th class="saju-header">지지</th>
                          \${daeun.pillars.map(p => \`
                            <td>
                              <div class="pillar-branch \${getElementClass(p.branch)}">\${p.branch}</div>
                            </td>
                          \`).join('')}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div class="mt-3 text-xs text-gray-500">
                    <i class="fas fa-info-circle mr-1"></i>
                    대운은 10년마다 바뀌는 큰 운의 흐름을 나타냅니다. 각 천간과 지지의 오행을 참고하세요.
                  </div>
                </div>
              \` : ''}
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
