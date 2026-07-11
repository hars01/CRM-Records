import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';
import { logger } from '../config/logger.js';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendPrompt(systemPrompt, userPrompt) {
  if (config.AI_PROVIDER === 'gemini') {
    return sendGeminiPrompt(systemPrompt, userPrompt);
  }
  throw new Error(`Unsupported AI provider: ${config.AI_PROVIDER}`);
}

async function sendGeminiPrompt(systemPrompt, userPrompt) {
  const apiKey = config.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add it to your .env file.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: config.AI_MODEL,
    systemInstruction: systemPrompt,
  });

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      logger.debug(`Gemini API call attempt ${attempt}/${MAX_RETRIES}`);

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.1, // low temp for deterministic JSON output
          maxOutputTokens: 8192,
        },
      });

      const text = result.response.text();

      if (!text || text.trim().length === 0) {
        throw new Error('Empty response from Gemini API');
      }

      logger.debug(`Gemini response received (${text.length} chars)`);
      return text;
    } catch (err) {
      const isLastAttempt = attempt === MAX_RETRIES;

      logger.warn(`Gemini API attempt ${attempt} failed: ${err.message}`);

      if (isLastAttempt) {
        throw new Error(`LLM API failed after ${MAX_RETRIES} attempts: ${err.message}`);
      }

      // Exponential backoff
      const delay = RETRY_DELAY_MS * Math.pow(2, attempt - 1);
      logger.debug(`Retrying in ${delay}ms...`);
      await sleep(delay);
    }
  }

  throw new Error('Unexpected: retry loop exhausted');
}
