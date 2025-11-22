import { GoogleGenAI } from "@google/genai";

// Initialize Gemini
// Note: In a real production app, ensure error handling if API_KEY is missing.
// The instructions guarantee process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateSqlFromIntent = async (userQuery: string, systemPrompt: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      ${systemPrompt}
      
      用户请求: "${userQuery}"
      
      任务: 根据系统提示中提供的数据库 Schema，生成一个有效的 SQL 查询语句来回答用户的请求。
      只返回 SQL 语句，不要包含 Markdown 格式（如 \`\`\`sql），不要包含解释。
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || "SELECT * FROM movies LIMIT 1;";
  } catch (error) {
    console.error("Gemini SQL Generation Error:", error);
    return "SELECT * FROM movies LIMIT 1;";
  }
};

export const generateFinalResponse = async (
  userQuery: string, 
  systemPrompt: string, 
  sql: string, 
  sqlResult: string,
  history: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      ${systemPrompt}

      [对话历史]
      ${history}

      [当前请求]
      用户: ${userQuery}

      [工具执行]
      SQL语句: ${sql}
      执行结果: ${sqlResult}

      [指令]
      根据工具执行的结果，用自然、专业的中文回复用户。
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || "已找到相关信息。";
  } catch (error) {
    console.error("Gemini Final Response Error:", error);
    return "抱歉，由于网络原因，我无法生成最终回复。";
  }
};
