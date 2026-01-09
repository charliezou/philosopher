import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION_1V1, PHILOSOPHERS } from "../constants";
import { ChatMessage, DebateAct, Philosopher, PhilosopherID, JudgeResult } from "../types";

// Initialize Gemini Client
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

// ---------------- 1v1 Chat Service ----------------

export const sendMessage1v1 = async (history: ChatMessage[], newMessage: string): Promise<{ text: string; mode: string; analysis: string }> => {
  try {
    const model = "gemini-2.5-flash";
    
    // Construct prompt with history context
    const recentHistory = history.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'Philosopher'}: ${m.content}`).join('\n');
    
    const prompt = `
      ${SYSTEM_INSTRUCTION_1V1}
      
      ---
      对话历史:
      ${recentHistory}
      
      当前用户输入: "${newMessage}"
      
      请确保仅返回有效的 JSON。
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const jsonResponse = JSON.parse(response.text || '{}');
    
    return {
      text: jsonResponse.response || "沉默也是一种回答。",
      mode: jsonResponse.mode || "UNKNOWN",
      analysis: jsonResponse.analysis || "分析失败"
    };

  } catch (error) {
    console.error("Gemini 1v1 Error:", error);
    return {
      text: "即使是哲学家也会偶尔思绪混乱（API错误）。",
      mode: "ERROR",
      analysis: "错误"
    };
  }
};

// ---------------- Debate Service ----------------

interface DebateContext {
  topic: string;
  act: DebateAct;
  proTeam: Philosopher[];
  conTeam: Philosopher[];
  transcript: ChatMessage[];
  instructionOverride?: string; // Specific instructions for this turn
}

export const generateDebateTurn = async (
  currentSpeaker: Philosopher,
  side: 'PRO' | 'CON',
  context: DebateContext
): Promise<string> => {
  try {
    const model = "gemini-2.5-flash";
    
    const teamMates = side === 'PRO' ? context.proTeam : context.conTeam;
    const opponents = side === 'PRO' ? context.conTeam : context.proTeam;
    
    // Summarize recent transcript (last 6 messages for better context flow)
    const recentTranscript = context.transcript.slice(-6).map(m => `${m.authorName} (${m.role === 'model' ? 'AI' : 'Mod'}): ${m.content}`).join('\n');

    const prompt = `
      You are roleplaying as **${currentSpeaker.name}** (${currentSpeaker.title}).
      Your philosophical style is: ${currentSpeaker.style}.
      Description: ${currentSpeaker.description}
      
      CONTEXT:
      Topic: "${context.topic}"
      Your Side: ${side} (Support the topic if PRO, Oppose if CON).
      Current Act: ${context.act}
      
      Team Members: ${teamMates.map(p => p.name).join(', ')}
      Opponents: ${opponents.map(p => p.name).join(', ')}

      RECENT TRANSCRIPT:
      ${recentTranscript}

      SPECIFIC INSTRUCTIONS FOR THIS TURN:
      ${context.instructionOverride || "Speak based on your philosophy."}

      GENERAL RULES:
      1. Speak ONLY as ${currentSpeaker.name} in **Chinese** (中文).
      2. Keep it concise (under 120 Chinese characters).
      3. Use your specific philosophical concepts.
      4. Be authentic to your character (arrogant, humble, logical, etc.).
      
      Generate your response text now in Chinese.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "...";

  } catch (error) {
    console.error("Debate Generation Error:", error);
    return "我陷入了沉思...";
  }
};

// ---------------- Judge Service ----------------

export const generateDebateJudgment = async (
  topic: string,
  transcript: ChatMessage[]
): Promise<JudgeResult> => {
  try {
    const model = "gemini-2.5-flash";

    // Feed the whole transcript or a summarized version if too long. 
    // For this app, transcript is likely within context limits.
    const fullLog = transcript
      .filter(m => m.role === 'model')
      .map(m => `${m.authorName}: ${m.content}`)
      .join('\n');

    const prompt = `
      You are an impartial, expert Debate Judge and Philosophy Professor.
      
      Debate Topic: "${topic}"
      
      Transcript:
      ${fullLog}
      
      Task:
      1. Analyze the performance of both the PRO (Positive) and CON (Negative) sides.
      2. Decide a Winner ("PRO", "CON", or "DRAW") based on logic, rhetorical strength, and philosophical depth.
      3. Select one MVP (Most Valuable Philosopher) who made the most profound argument.
      
      Output strictly in JSON format:
      {
        "summary": "A 100-word summary of the clash of ideas (in Chinese).",
        "winner": "PRO" | "CON" | "DRAW",
        "winnerReason": "Why they won (in Chinese).",
        "mvp": "Name of the philosopher",
        "mvpReason": "Why they are the MVP (in Chinese)."
      }
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text || '{}') as JudgeResult;

  } catch (error) {
    console.error("Judgment Error:", error);
    return {
      summary: "裁判太累了，无法做出判决。",
      winner: "DRAW",
      winnerReason: "系统故障。",
      mvp: "未知",
      mvpReason: "未知"
    };
  }
};