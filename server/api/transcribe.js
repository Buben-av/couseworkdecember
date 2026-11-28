// server/api/transcribe.js
const { getGeminiClient } = require('../geminiClient');
const { mapGeminiError }  = require('../utils/errorMapping');

const MODEL = 'gemini-2.5-flash';

/**
 * Распознавание речи.
 *
 * Язык НЕ фиксируем: ассистент двуязычный, и пользователь может задать вопрос
 * и по-русски, и по-английски. Раньше промпт требовал расшифровку «на русском
 * языке» — английская фраза при этом переводилась или искажалась, и ассистент
 * отвечал не на том языке, на котором его спросили.
 */
const PROMPT = [
  'Transcribe this audio recording verbatim, in the SAME language that is spoken.',
  'The speaker uses either Russian or English. Do not translate, do not paraphrase,',
  'do not add punctuation-only commentary.',
  'Return ONLY the transcribed text, with no quotes, notes or formatting.',
].join(' ');

async function transcribeHandler(req, res) {
  const { audioBase64, mimeType } = req.body || {};

  if (!audioBase64 || typeof audioBase64 !== 'string') {
    return res.status(400).json({ error: 'Поле audioBase64 обязательно' });
  }

  try {
    const client = getGeminiClient();
    const effectiveMimeType = mimeType || 'audio/m4a';

    const response = await client.models.generateContent({
      model: MODEL,
      contents: [
        {
          inlineData: {
            mimeType: effectiveMimeType,
            data: audioBase64,
          },
        },
        PROMPT,
      ],
      config: {
        temperature: 0.1,
      },
    });

    const text = (response.text || '').trim();
    console.log(`[transcribe] Gemini распознал: "${text}"`);
    res.json({ text });

  } catch (error) {
    console.error('[transcribe] Ошибка транскрибации Gemini:', error);
    res.status(502).json({ error: mapGeminiError(error) });
  }
}

module.exports = { transcribeHandler };
