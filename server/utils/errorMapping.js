// server/utils/errorMapping.js
function mapGeminiError(error) {
  const msg = error?.message || String(error || 'Неизвестная ошибка');

  if (msg.includes('GEMINI_API_KEY')) return msg;
  if (msg.includes('API_KEY_INVALID') || msg.includes('403') || msg.includes('API key not valid')) {
    return 'Недействительный GEMINI_API_KEY. Проверьте ключ в файле .env';
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota')) {
    return 'Превышен лимит запросов Gemini API. Подождите немного и повторите запрос.';
  }
  if (msg.includes('503') || msg.includes('overloaded') || msg.includes('UNAVAILABLE')) {
    return 'Gemini API временно перегружен. Повторите запрос через пару секунд.';
  }

  return 'Ошибка Gemini API: ' + msg;
}

module.exports = { mapGeminiError, mapGroqError: mapGeminiError };
