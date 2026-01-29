import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  GEMINI_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

// Gemini API를 사용한 사주 채팅
app.post('/chat', async (c) => {
  try {
    const { message, sajuData } = await c.req.json();
    
    if (!message) {
      return c.json({ error: '메시지를 입력해주세요.' }, 400);
    }

    // 환경 변수에서 API 키 가져오기
    const apiKey = c.env?.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return c.json({ 
        error: 'Gemini API 키가 설정되지 않았습니다.',
        fallback: '죄송합니다. 현재 AI 사주 상담 서비스가 설정되지 않았습니다. 관리자에게 문의해주세요.'
      }, 500);
    }

    // 현재 날짜 정보
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();
    const currentDateStr = `${currentYear}년 ${currentMonth}월 ${currentDay}일`;
    
    // 사주 컨텍스트 구성
    let context = '당신은 전문 사주 명리학 상담사입니다. 사용자의 사주를 바탕으로 친절하고 상세하게 답변해주세요.\n\n';
    context += `**현재 날짜: ${currentDateStr} (양력)**\n\n`;
    
    if (sajuData) {
      context += `사용자의 사주팔자 정보:\n`;
      context += `- 이름: ${sajuData.name || '미상'}\n`;
      context += `- 성별: ${sajuData.gender === 'male' ? '남성' : '여성'}\n`;
      context += `- 생년월일: ${sajuData.year}년 ${sajuData.month}월 ${sajuData.day}일\n`;
      if (sajuData.hour >= 0) {
        context += `- 시간: ${sajuData.hour}시\n`;
      }
      context += `- 사주: ${sajuData.saju?.year || ''} ${sajuData.saju?.month || ''} ${sajuData.saju?.day || ''} ${sajuData.saju?.hour || ''}\n`;
      context += `\n`;
    }

    // Gemini API 호출
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: context + '사용자 질문: ' + message
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);
      return c.json({ 
        error: 'AI 응답을 생성할 수 없습니다.',
        details: errorText
      }, 500);
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '응답을 생성할 수 없습니다.';

    return c.json({
      success: true,
      response: aiResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('AI chat error:', error);
    return c.json({ 
      error: '채팅 처리 중 오류가 발생했습니다.',
      details: error.message 
    }, 500);
  }
});

export default app;
