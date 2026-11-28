// server/geminiClient.js
const { GoogleGenAI } = require('@google/genai');

let aiClient = null;

function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY не задан в файле .env (в корне или в server/.env)');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Экспортируем getGeminiClient и алиас getGroqClient для совместимости
module.exports = { getGeminiClient, getGroqClient: getGeminiClient };
