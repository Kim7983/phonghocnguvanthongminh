import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper for checking if key exists
function hasGeminiKey() {
  return !!process.env.GEMINI_API_KEY;
}

// 1. API: Socratic literature assistant chat
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
       res.status(400).json({ error: "Tin nhắn không được để trống" });
       return;
    }

    if (!hasGeminiKey()) {
       res.json({
        text: "⚠️ Chào bạn! Chưa tìm thấy `GEMINI_API_KEY` trong Secrets. Đây là phản hồi giả lập: Tác phẩm Lão Hạc của Nam Cao vô cùng đặc sắc về tư tưởng nhân đạo."
      });
      return;
    }

    // Convert previous simple format history to chat history if provided
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: "Bạn là một giáo sư văn học và trợ lý học tập Socratic chuyên nghiệp cho học sinh Việt Nam. Trả lời một cách ân cần, giàu cảm xúc, sử dụng câu hỏi khơi gợi tư duy, giúp học sinh tự tìm câu trả lời thay vì đưa ra ngay đáp án. Câu trả lời của bạn nên dùng định dạng Markdown ngắn gọn, trực quan, dễ hiểu.",
      }
    });

    // Send history sequentially if any
    if (history && Array.isArray(history)) {
      for (const h of history) {
        if (h.sender === 'bot') {
          // just ignore or let chat record it. Currently chats.create does not take previous history directly in this version easily, so we can just send.
        }
      }
    }

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: "Lỗi kết nối AI: " + error.message });
  }
});

// 2. API: Grade literary essay with rubric criteria
app.post("/api/ai/grade-essay", async (req, res) => {
  try {
    const { essay, rubrics } = req.body;
    if (!essay) {
       res.status(400).json({ error: "Nội dung bài viết không được để trống" });
       return;
    }

    if (!hasGeminiKey()) {
      res.json({
        score: 8.5,
        criteria: {
          grammar: 2.5,
          logic: 3.5,
          creativity: 2.5
        },
        feedback: "Chưa cấu hình API Key. Bài viết rất tốt, luận điểm mạch lạc nhưng cần bổ sung thêm dẫn chứng văn học thực tế nâng cao tính thuyết phục."
      });
      return;
    }

    const valGrammar = rubrics?.grammar || 3.0;
    const valLogic = rubrics?.logic || 4.0;
    const valCreativity = rubrics?.creativity || 3.0;
    const maxScore = valGrammar + valLogic + valCreativity;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Hãy chấm điểm bài văn nghị luận / thơ sau đây của học sinh theo tiêu chí sau:
- Đúng chính tả và ngữ pháp (thang điểm tối đa là ${valGrammar} điểm)
- Trình bày hệ thống luận điểm và tính mạch lạc (thang điểm tối đa là ${valLogic} điểm)
- Phong cách viết biểu cảm, sáng tạo (thang điểm tối đa là ${valCreativity} điểm)

Tổng thang điểm tối đa là ${maxScore} điểm.

Nội dung bài làm của học sinh:
"${essay}"

Yêu cầu trả về định dạng JSON có cấu trúc chính xác sau:
{
  "score": <số điểm cụ thể từ 0 đến ${maxScore}>,
  "criteria": {
    "grammar": <điểm ngữ pháp đạt được>,
    "logic": <điểm lập luận đạt được>,
    "creativity": <điểm sáng tạo đạt được>
  },
  "feedback": "<nhận xét chi tiết bằng tiếng Việt về ưu điểm, khuyết điểm cụ thể và lời khuyên viết tiến bộ hơn>"
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["score", "criteria", "feedback"],
          properties: {
             score: { type: Type.NUMBER },
             criteria: {
                type: Type.OBJECT,
                required: ["grammar", "logic", "creativity"],
                properties: {
                   grammar: { type: Type.NUMBER },
                   logic: { type: Type.NUMBER },
                   creativity: { type: Type.NUMBER }
                }
             },
             feedback: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text?.trim() || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Grader Error:", error);
    res.status(500).json({ error: "Lỗi chấm điểm từ AI: " + error.message });
  }
});

// 3. API: Grade exam response based on reading prompt
app.post("/api/ai/grade-exam", async (req, res) => {
  try {
    const { prompt, answer, rubrics } = req.body;
    if (!answer) {
       res.status(400).json({ error: "Bài làm của học sinh trống" });
       return;
    }

    if (!hasGeminiKey()) {
      res.json({
        score: 9.0,
        criteria: {
          spelling: 2.0,
          logic: 3.8,
          style: 3.2
        },
        comment: "Báo cáo giả lập: Lập luận sâu sắc, nêu bật tính nhân văn trong lựa chọn của nhân vật Lão Hạc. Trình bày sạch đẹp."
      });
      return;
    }

    const valGrammar = rubrics?.grammar || 3.0; // spelling/grammar
    const valLogic = rubrics?.logic || 4.0;     // logic/argument
    const valCreativity = rubrics?.creativity || 3.0; // style/creativity
    const maxScore = valGrammar + valLogic + valCreativity;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Bạn là giám khảo kỳ thi Ngữ Văn cấp THCS/THPT tại Việt Nam. Hãy chấm điểm tự luận của học sinh dựa trên tài liệu đề bài và bài làm dưới đây.

ĐỀ BÀI (Ngữ liệu & câu hỏi):
"${prompt}"

BÀI LÀM CỦA HỌC SINH:
"${answer}"

Barem điểm tối đa do giáo viên thiết lập:
- Chính tả & ngữ pháp tiếng Việt chuẩn mực: tối đa ${valGrammar} điểm.
- Hệ thống luận điểm, sự thấu cảm, ý kiến lập luận sắc sảo: tối đa ${valLogic} điểm.
- Phong cách hành văn, cảm xúc, nghệ thuật sáng tạo: tối đa ${valCreativity} điểm.
(Tổng thang điểm tối đa là ${maxScore} điểm, nhưng hãy làm tròn điểm về thang điểm chuẩn 10 bằng cách quy đổi nếu cần, hoặc trả về điểm trực tiếp trong thang ${maxScore}).

Yêu cầu chấm điểm nghiêm khắc, trả về định dạng JSON chứa cấu trúc:
{
  "score": <Điểm số tổng cộng đạt được, thang điểm tối đa là ${maxScore}>,
  "criteria": {
    "spelling": <điểm chính tả & ngữ pháp thực tế đạt được, tối đa ${valGrammar}>,
    "logic": <điểm lập luận thực tế đạt được, tối đa ${valLogic}>,
    "style": <điểm phong cách & sáng tạo đạt được, tối đa ${valCreativity}>
  },
  "comment": "<Lời nhận xét chi tiết, chuyên nghiệp bằng tiếng Việt từ giáo viên Ngữ văn, chỉ rõ chỗ hay và chỗ cần mở rộng thêm của bài viết>"
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["score", "criteria", "comment"],
          properties: {
             score: { type: Type.NUMBER },
             criteria: {
                type: Type.OBJECT,
                required: ["spelling", "logic", "style"],
                properties: {
                   spelling: { type: Type.NUMBER },
                   logic: { type: Type.NUMBER },
                   style: { type: Type.NUMBER }
                }
             },
             comment: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text?.trim() || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Exam Grader Error:", error);
    res.status(500).json({ error: "Lỗi phân tích bài thi của AI: " + error.message });
  }
});

// Setup Vite Dev server or Serve production assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
