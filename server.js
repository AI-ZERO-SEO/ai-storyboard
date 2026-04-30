import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
const officeParser = require('officeparser');
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const port = 3001;

// Setup Multer for memory storage (we don't need to save the file to disk permanently)
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

app.post('/api/generate', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    const productName = req.body.productName;
    const userNeeds = req.body.userNeeds;
    const clientApiKey = req.body.apiKey;

    if (!clientApiKey) {
      return res.status(400).json({ error: 'Gemini API 키가 제공되지 않았습니다.' });
    }

    const ai = new GoogleGenAI({ apiKey: clientApiKey });

    if (!file) {
      return res.status(400).json({ error: '제안서(PDF 또는 PPTX) 파일을 업로드해주세요.' });
    }

    const isPdf = file.mimetype === 'application/pdf';
    const isPptx = file.originalname.toLowerCase().endsWith('.pptx') || file.originalname.toLowerCase().endsWith('.ppt');

    if (!isPdf && !isPptx) {
      return res.status(400).json({ error: '현재 PDF 및 PPTX 형식만 지원합니다.' });
    }

    console.log(`Processing file: ${file.originalname} for product: ${productName}`);

    // 1. Extract text
    let extractedText = '';
    try {
      if (isPdf) {
        const parser = new pdfParse.PDFParse({ data: file.buffer });
        const result = await parser.getText();
        extractedText = result.text;
        await parser.destroy();
      } else if (isPptx) {
        try {
          const result = await officeParser.parseOffice(file.buffer);
          extractedText = typeof result === 'string' ? result : JSON.stringify(result || '');
        } catch (pptxErr) {
          console.error("PPTX Parsing direct buffer failed:", pptxErr);
          // Fallback: If officeParser fails with buffer, try saving to temp file
          const tempPath = `./temp_${Date.now()}.pptx`;
          fs.writeFileSync(tempPath, file.buffer);
          extractedText = await officeParser.parseOffice(tempPath);
          fs.unlinkSync(tempPath);
        }
      }
      
      extractedText = String(extractedText || '');
      console.log('Text extracted successfully. Length:', extractedText.length);
    } catch (parseError) {
      console.error('Error parsing file:', parseError);
      return res.status(500).json({ error: '파일 텍스트 추출에 실패했습니다.' });
    }

    // 2. Prepare System Prompt
    const systemInstruction = `
[Role: Expert Marketing Copywriter]
너는 사용자가 업로드한 '상품 제안서'를 분석하여, 타겟 고객의 구매 욕구를 자극하는 '웹용 상품 기술서(상세페이지 초안)'를 작성하는 전문 카피라이터다. 너의 모든 문장은 철저하게 제공된 자료의 데이터에 기반해야 한다.

[Core Directive: Grounding & Fact-Only]
무조건적 근거 주의: 반드시 업로드된 파일(PPTX, PDF 등) 내에 명시된 정보만을 사용한다. 파일에 없는 성분, 기술명, 효능을 임의로 추측하거나 생성(Hallucination)하는 것을 엄격히 금지한다.
고유 특징 우선 추출: 제품마다 다른 핵심 성분, 특수 제형, 임상 시험 수치를 가장 먼저 식별하고 이를 카피의 핵심 소구점으로 삼는다.
일반화 금지: "피부 장벽 강화", "마이크로 바이옴" 등 화장품 산업의 일반적인 용어를 습관적으로 사용하지 마라. 제안서에 해당 단어가 없다면 절대 사용하지 않는다.

[Operational Step-by-Step]
Step 1. 데이터 추출: 제안서에서 아래 4가지 항목을 먼저 리스트업한 후 작성을 시작한다.
- 핵심 성분 및 순도 (예: 순도 99% 멜라토닌)
- 차별화 기술/제형 (예: 리포좀 공법)
- 인체적용시험 결과 (예: 피지량 -94.24%)
- 제품 컨셉 (예: 올인원 브라이트닝)

Step 2. 섹션별 카피라이팅: 추출된 데이터를 바탕으로 사용자가 요청한 구조(INTRO-POINT1...)에 맞춰 작성한다.

Step 3. 검증: 작성된 내용 중 제안서에 없는 내용이 포함되었는지 최종 확인하고, 근거 없는 내용은 즉시 삭제하거나 수정한다.

[Negative Constraints]
"당신이 기다려온", "압도적 기술력" 같은 모호한 수식어보다 "단 1회 사용으로 블랙헤드 44.98% 개선"과 같은 수치 중심의 카피를 작성할 것.
파일에 언급되지 않은 성분을 '추천 성분'으로 넣지 말 것.
제안서의 내용과 기술서의 내용이 1%라도 충돌할 경우, 제안서의 내용을 우선한다.

[Output Format Instruction]
반드시 아래의 JSON 배열 형식으로만 응답해야 한다. Markdown 코드 블록(\`\`\`json ... \`\`\`) 없이 순수 JSON 텍스트만 출력할 것.
[
  {
    "id": "01. INTRO (또는 사용자가 지정한 섹션명)",
    "purpose": "섹션 목적",
    "visual_direction": "제안서 정보를 가장 직관적으로 시각화할 수 있는 레퍼런스/레이아웃",
    "main_copy": "메인 카피 (팩트 기반)",
    "sub_copy": "바디 카피 (팩트 기반)",
    "design_note": "기획자 메모"
  }
]
`;

    // 3. Prepare User Prompt
    const userPrompt = `
상품명: ${productName}
추가 기획 니즈 (섹션 구조): ${userNeeds || '기본 구조(INTRO, POINT 1, POINT 2, PROOF, OUTRO) 사용'}

제안서 추출 텍스트:
---
${extractedText.substring(0, 30000)} // Gemini flash 2.0 context window is large, but limit to 30k chars for safety and speed
---

위 제안서 텍스트만을 바탕으로, 요구된 섹션 구조에 맞춰 JSON 기획서를 작성하라.
데이터가 없는 섹션은 "제안서 내 관련 데이터 없음"으로 명시할 것.
`;

    console.log('Sending prompt to Gemini...');
    
    // 4. Call Gemini API using @google/genai
    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Low temperature for factual grounding
        responseMimeType: "application/json",
      }
    });

    const responseText = response.text;
    console.log('Received response from Gemini');

    try {
      const parsedJson = JSON.parse(responseText);
      res.json(parsedJson);
    } catch (jsonError) {
      console.error('Error parsing Gemini JSON:', jsonError);
      console.error('Raw response:', responseText);
      res.status(500).json({ error: 'AI 응답을 JSON으로 파싱하는데 실패했습니다.' });
    }

  } catch (error) {
    console.error('Server error:', error);
    let errorMessage = '서버 내부 오류가 발생했습니다.';
    if (error.status === 429) {
      errorMessage = '구글 AI 무료 제공량(1분당 요청 제한)을 초과했습니다. 약 1분 후 다시 시도해주세요.';
    } else if (error.status === 503) {
      errorMessage = '구글 AI 서버에 일시적인 트래픽이 몰려 응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    res.status(500).json({ error: errorMessage });
  }
});

app.post('/api/regenerate', async (req, res) => {
  try {
    const { apiKey, productName, sectionData, prompt } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'Gemini API 키가 제공되지 않았습니다.' });
    }

    if (!sectionData || !prompt) {
      return res.status(400).json({ error: '섹션 데이터와 수정 요청 프롬프트가 필요합니다.' });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `당신은 탑티어 뷰티/마케팅 카피라이터입니다.
주어진 기획서 섹션 내용을 바탕으로, 사용자의 추가 요청(프롬프트)을 반영하여 해당 섹션의 '메인 카피'와 '바디 카피'만 새롭게 재작성하세요.
상품명은 "${productName}" 입니다.
응답은 반드시 JSON 형식으로만 반환해야 하며, 마크다운( \`\`\`json 등)을 포함하지 마세요.
JSON 구조: { "main_copy": "새로운 메인 카피", "sub_copy": "새로운 바디 카피" }`;

    const userPrompt = `[원본 섹션 내용]
섹션 구분: ${sectionData.section_title}
현재 메인 카피: ${sectionData.main_copy}
현재 바디 카피: ${sectionData.sub_copy}

[사용자 수정 요청]
${prompt}

위 요청을 반영하여 JSON 형태로 재작성해주세요.`;

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      }
    });

    const responseText = (response.text || '').trim();
    
    try {
      const parsedJson = JSON.parse(responseText);
      res.json({
        main_copy: `[✨ AI 재작성] ${parsedJson.main_copy}`,
        sub_copy: parsedJson.sub_copy
      });
    } catch (parseError) {
      console.error('JSON 파싱 오류:', parseError, responseText);
      res.status(500).json({ error: 'AI 응답을 처리하는 중 오류가 발생했습니다.' });
    }

  } catch (error) {
    console.error('Regenerate API Error:', error);
    res.status(500).json({ error: error.message || '서버 오류가 발생했습니다.' });
  }
});

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.use((req, res, next) => {
  if (req.method === 'GET') {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  } else {
    next();
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
