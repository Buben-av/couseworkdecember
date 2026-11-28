// server/api/generate-tour.js
const { getGeminiClient } = require('../geminiClient');
const { mapGeminiError }  = require('../utils/errorMapping');

const MODEL = 'gemini-2.5-flash';

const SYSTEM_PROMPT = `
Ты — эксперт по туризму в Беларуси. Составляй маршруты туров. Отвечай строго в формате JSON.

ПРАВИЛА ПОДБОРА (жадный алгоритм):
1. На каждый день выбирай объекты с наивысшим рейтингом, подходящие по интересам пользователя
2. Суммарное время посещения за день не превышает 8 часов (сумма avg_visit_time_hours)
3. Суммарная стоимость за день не превышает (бюджет ÷ кол-во дней) BYN (сумма avg_price)
4. Каждая локация используется только один раз за весь тур
5. Используй ТОЛЬКО места из переданного списка локаций — не выдумывай

Язык ответа: русский. Все цены в BYN.

ОБЯЗАТЕЛЬНЫЙ ФОРМАТ ОТВЕТА (только JSON, без пояснений снаружи):
{
  "title": "название тура",
  "description": "короткое описание тура 1-2 предложения",
  "days": [
    {
      "day": 1,
      "summary": "краткое описание дня",
      "locations": [
        {
          "name": "точное название из списка",
          "description": "описание места",
          "category": "категория",
          "rating": 4.5,
          "avg_visit_time_hours": 2.0,
          "avg_price": 15.0,
          "latitude": 53.9045,
          "longitude": 27.5615,
          "order_in_day": 1
        }
      ]
    }
  ]
}
`.trim();

async function generateTourHandler(req, res) {
  const { preferences, locations } = req.body || {};

  if (!preferences || typeof preferences !== 'object') {
    return res.status(400).json({ error: 'Поле preferences обязательно' });
  }

  const safeLocations = Array.isArray(locations) ? locations : [];

  const locationsForAI = safeLocations.map(l => ({
    name:                 l.name,
    description:          l.description,
    category:             l.category,
    rating:               l.rating,
    avg_visit_time_hours: l.avg_visit_time_hours,
    avg_price:            l.avg_price,
    latitude:             l.latitude,
    longitude:            l.longitude,
  }));

  const dailyBudget = preferences.budget
    ? Math.round(preferences.budget / (preferences.duration_days || 1))
    : 'не ограничен';

  const userMessage =
    `Предпочтения пользователя:\n` +
    `- Длительность: ${preferences.duration_days || 1} дней\n` +
    `- Интересы: ${(preferences.interests || []).join(', ') || 'любые'}\n` +
    `- Бюджет: ${preferences.budget || 'не указан'} BYN (≈${dailyBudget} BYN/день)\n` +
    `- Формат: ${preferences.travel_format || 'не указан'}\n\n` +
    `Доступные локации:\n${JSON.stringify(locationsForAI, null, 2)}`;

  const MAX_RETRIES = 3;
  let lastError = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const client = getGeminiClient();

      const response = await client.models.generateContent({
        model: MODEL,
        contents: userMessage,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      });

      const raw = response.text || '';
      if (!raw) throw new Error('Пустой ответ от Gemini');

      const tourData = JSON.parse(raw);
      tourData.preferences = preferences;

      // Восстанавливаем оригинальные изображения и id
      if (Array.isArray(tourData.days)) {
        for (const day of tourData.days) {
          if (!Array.isArray(day.locations)) continue;
          for (const loc of day.locations) {
            const original = safeLocations.find(l => l.name === loc.name);
            if (original) {
              loc.imageUrl  = original.imageUrl || original['imageUrl '] || original.ImageUrl;
              loc.latitude  = original.latitude;
              loc.longitude = original.longitude;
              loc.id        = original.id;
              loc.avg_price = original.avg_price;
              loc.avg_visit_time_hours = original.avg_visit_time_hours;
              loc.open_time = original.open_time;
              loc.close_time = original.close_time;
              loc.city = original.city;
            }
          }
        }
      }

      console.log(`[generate-tour] Тур "${tourData.title}" сформирован через Gemini`);
      return res.json(tourData);

    } catch (error) {
      lastError = error;
      const msg = error?.message || '';

      if (msg.includes('503') || msg.includes('overloaded') || msg.includes('429')) {
        const delay = Math.pow(2, attempt) * 1000;
        console.warn(`[generate-tour] Попытка ${attempt + 1} не удалась, повтор через ${delay}мс...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      break;
    }
  }

  console.error('[generate-tour] Ошибка:', lastError);
  res.status(502).json({ error: mapGeminiError(lastError) });
}

module.exports = { generateTourHandler };
