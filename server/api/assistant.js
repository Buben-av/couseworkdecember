const { getGeminiClient } = require('../geminiClient');
const { mapGeminiError }  = require('../utils/errorMapping');

const MODEL = 'gemini-2.5-flash';

/**
 * POST /api/assistant
 *
 * Единая точка входа для голосового ассистента "Гид" — закрывает все 5
 * кейсов из ТЗ одним эндпоинтом:
 *   1. route_stop   — «Автоштурман»       (остановка по пути за рулём)
 *   2. story        — «Радио-рассказчик»  (история о проезжаемом месте)
 *   3. audio_guide  — «Аудиогид»          (рассказ/вопрос об объекте на месте)
 *   4. gastro       — «Гастро-эксперт»    (вопросы про белорусскую кухню)
 *   5. time_check   — «Тайм-контроль»     (успеваем ли, когда закрытие)
 *   + general       — любой другой туристический вопрос (fallback)
 *
 * Дизайн: один вызов Gemini классифицирует намерение. Для кейсов, которые
 * нужно ЧЕСТНО посчитать (расстояние, время в пути, часы работы) — модель
 * НЕ придумывает цифры, а только извлекает параметры; сами цифры считает
 * сервер (haversine + шаблонная фраза). Это исключает галлюцинации в
 * "успеете/не успеете" и расстояниях.
 *
 * ЯЗЫК. Ассистент двуязычный: русский и английский. Язык приходит с клиента
 * в поле `lang` (определяется по языку команды), а если не пришёл — сервер
 * определяет его сам. На этом языке формулирует ответ и модель, и шаблонные
 * фразы сервера — иначе на английский вопрос прилетал бы расчёт по-русски.
 */

// ─── Язык ────────────────────────────────────────────────────────────────────

function detectLang(text, fallback = 'ru') {
  if (!text) return fallback;
  const cyrillic = (String(text).match(/[а-яё]/gi) || []).length;
  const latin    = (String(text).match(/[a-z]/gi) || []).length;
  if (cyrillic === 0 && latin === 0) return fallback;
  return cyrillic >= latin ? 'ru' : 'en';
}

function pickLang(requested, command) {
  return requested === 'en' || requested === 'ru' ? requested : detectLang(command);
}

// ─── Геометрия и время ───────────────────────────────────────────────────────

function haversineKm(lat1, lon1, lat2, lon2) {
  if ([lat1, lon1, lat2, lon2].some(v => typeof v !== 'number' || Number.isNaN(v))) return Infinity;
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Средняя скорость — грубая оценка без платного Distance Matrix API.
const AVG_SPEED_KMH = { driving: 50, walking: 4.8 };
function estimateMinutes(km, mode) {
  const speed = AVG_SPEED_KMH[mode] || AVG_SPEED_KMH.driving;
  return Math.max(1, Math.round((km / speed) * 60));
}

function toMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function fromMinutes(mins) {
  const wrapped = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Часы работы по умолчанию, если у локации нет open_time/close_time в БД
const DEFAULT_HOURS = {
  history:      { open: '09:00', close: '18:00' },
  museum:       { open: '10:00', close: '18:00' },
  architecture: { open: '08:00', close: '20:00' },
  gastro:       { open: '10:00', close: '22:00' },
  active:       { open: '08:00', close: '20:00' },
  nature:       { open: '00:00', close: '23:59' },
};

const CATEGORY_LABELS = {
  ru: {
    gastro:       'кафе',
    history:      'исторический объект',
    nature:       'природное место',
    architecture: 'архитектурный памятник',
    active:       'место для активного отдыха',
    museum:       'музей',
  },
  en: {
    gastro:       'a place to eat',
    history:      'a historical site',
    nature:       'a natural spot',
    architecture: 'an architectural landmark',
    active:       'a spot for outdoor activities',
    museum:       'a museum',
  },
};

// ─── Тексты, которые формулирует сам сервер ──────────────────────────────────

const MESSAGES = {
  ru: {
    needLocationRoute: 'Чтобы найти остановку по пути, разрешите доступ к геолокации в настройках приложения.',
    needLocationTime:  'Чтобы посчитать время в пути, разрешите доступ к геолокации.',
    needLocationTitle: 'Нужна геолокация',
    nothingNearTitle:  'Ничего рядом не нашлось',
    nothingNear:       (r) => `В радиусе ${r} км подходящих мест не нашлось. Могу поискать шире, если скажете «поищи дальше».`,
    routeStopTitle:    'Остановка по пути',
    routeStop: (dist, label, name, rating, eta) =>
      `В ${dist} есть ${label} «${name}»${rating}. Это около ${eta} минут в пути. Добавить заезд в маршрут?`,
    ratingPart:        (r) => `, рейтинг ${r}`,
    notFoundTitle:     'Не нашли место',
    notFound:          'Уточните, пожалуйста, название места — я не смог его найти в базе.',
    timeCheckTitle:    'Успеваете?',
    hoursNote:         ' (ориентировочно, уточните на месте)',
    tooLate: (name, close, note, eta, dist, arrive) =>
      `${name} закрывается в ${close}${note}. Идти вам ${eta} минут (${dist}), придёте примерно к ${arrive} — ` +
      'боюсь, уже не успеете. Стоит выбрать другое время или место.',
    partial: (name, close, note, arrive, visit, spare) =>
      `Успеете зайти: ${name} работает до ${close}${note}, вы придёте около ${arrive}. ` +
      `Но на полноценный осмотр (~${visit} мин) времени может не хватить — останется только ${spare} минут до закрытия.`,
    inTime: (name, close, note, eta, dist, arrive, spare) =>
      `Успеваете! Идти ${eta} минут (${dist}), придёте к ${arrive}. ` +
      `${name} работает до ${close}${note} — в запасе будет около ${spare} минут.`,
    notHeard:          'Не расслышал, повторите, пожалуйста.',
    meters:            (m) => `${m} м`,
    kilometers:        (km) => `${km} км`,
  },
  en: {
    needLocationRoute: 'To find a stop along your route, please allow location access in the app settings.',
    needLocationTime:  'To work out the travel time, please allow location access.',
    needLocationTitle: 'Location needed',
    nothingNearTitle:  'Nothing found nearby',
    nothingNear:       (r) => `I could not find anything suitable within ${r} km. Say "search wider" and I will look further.`,
    routeStopTitle:    'Stop along the way',
    routeStop: (dist, label, name, rating, eta) =>
      `${dist} away there is ${label}, "${name}"${rating}. That is about ${eta} minutes of travel. Shall I add this stop to your route?`,
    ratingPart:        (r) => `, rated ${r}`,
    notFoundTitle:     'Place not found',
    notFound:          'Could you repeat the name of the place? I could not find it in the database.',
    timeCheckTitle:    'Will you make it?',
    hoursNote:         ' (approximate, please check on site)',
    tooLate: (name, close, note, eta, dist, arrive) =>
      `${name} closes at ${close}${note}. It takes you ${eta} minutes (${dist}), so you would arrive around ${arrive} — ` +
      'I am afraid you would not make it. Better pick another time or place.',
    partial: (name, close, note, arrive, visit, spare) =>
      `You will get in: ${name} is open until ${close}${note} and you arrive around ${arrive}. ` +
      `But a full visit takes about ${visit} minutes, and only ${spare} minutes are left before closing.`,
    inTime: (name, close, note, eta, dist, arrive, spare) =>
      `You will make it! It takes ${eta} minutes (${dist}), so you arrive by ${arrive}. ` +
      `${name} is open until ${close}${note} — about ${spare} minutes to spare.`,
    notHeard:          'I did not catch that, could you repeat it please?',
    meters:            (m) => `${m} m`,
    kilometers:        (km) => `${km} km`,
  },
};

function findLocationByName(name, locations) {
  if (!name) return null;
  const norm = String(name).toLowerCase().trim();
  if (!norm) return null;
  return locations.find(l => {
    const ln = (l.name || '').toLowerCase();
    return ln.includes(norm) || norm.includes(ln);
  }) || null;
}

function formatDistance(km, lang) {
  const m = MESSAGES[lang];
  return km < 1 ? m.meters(Math.round(km * 1000)) : m.kilometers(km.toFixed(1));
}

// ─── Кейс 1: Автоштурман (route_stop) ────────────────────────────────────────

function handleRouteStop(classification, userLocation, locations, lang) {
  const m = MESSAGES[lang];

  if (!userLocation) {
    return {
      case: 'route_stop',
      title: m.needLocationTitle,
      speech: m.needLocationRoute,
      data: null,
      action: null,
    };
  }

  const category = (classification.search_category || 'gastro').toLowerCase();
  const radius   = classification.radius_km || 15;

  const candidates = locations
    .filter(l => (l.category || '').toLowerCase() === category)
    .map(l => ({ ...l, distanceKm: haversineKm(userLocation.latitude, userLocation.longitude, l.latitude, l.longitude) }))
    .filter(l => Number.isFinite(l.distanceKm) && l.distanceKm <= radius)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 3);

  if (candidates.length === 0) {
    return {
      case: 'route_stop',
      title: m.nothingNearTitle,
      speech: m.nothingNear(radius),
      data: null,
      action: null,
    };
  }

  const best   = candidates[0];
  const mode   = classification.travel_mode || 'driving';
  const etaMin = estimateMinutes(best.distanceKm, mode);
  const label  = CATEGORY_LABELS[lang][best.category] || CATEGORY_LABELS[lang].history;
  const ratingPart = best.rating ? m.ratingPart(best.rating) : '';

  return {
    case: 'route_stop',
    title: m.routeStopTitle,
    speech: m.routeStop(formatDistance(best.distanceKm, lang), label, best.name, ratingPart, etaMin),
    data: {
      location: best,
      distanceKm: Math.round(best.distanceKm * 10) / 10,
      etaMin,
      alternatives: candidates.slice(1).map(c => ({ name: c.name, distanceKm: Math.round(c.distanceKm * 10) / 10 })),
    },
    action: { type: 'navigate_to_location', location: best },
  };
}

// ─── Кейс 5: Тайм-контроль (time_check) ──────────────────────────────────────

function handleTimeCheck(classification, userLocation, nowHHMM, nearLocation, locations, lang) {
  const m = MESSAGES[lang];
  const target = nearLocation || findLocationByName(classification.target_location_name, locations);

  if (!target) {
    return {
      case: 'time_check',
      title: m.notFoundTitle,
      speech: m.notFound,
      data: null,
      action: null,
    };
  }
  if (!userLocation) {
    return {
      case: 'time_check',
      title: m.needLocationTitle,
      speech: m.needLocationTime,
      data: null,
      action: { type: 'navigate_to_location', location: target },
    };
  }

  const distanceKm = haversineKm(userLocation.latitude, userLocation.longitude, target.latitude, target.longitude);
  const mode   = classification.travel_mode || 'walking';
  const etaMin = estimateMinutes(distanceKm, mode);

  const hasRealHours = Boolean(target.open_time && target.close_time);
  const hours = hasRealHours
    ? { open: target.open_time, close: target.close_time }
    : (DEFAULT_HOURS[target.category] || DEFAULT_HOURS.history);

  const nowMin    = toMinutes(nowHHMM) ?? (new Date().getHours() * 60 + new Date().getMinutes());
  const closeMin  = toMinutes(hours.close);
  const arriveMin = nowMin + etaMin;
  const visitMin  = Math.round((target.avg_visit_time_hours || 1) * 60);

  const canMake        = closeMin === null ? true : arriveMin < closeMin;
  const minutesToSpare = closeMin === null ? null : closeMin - arriveMin;
  const canFullyVisit  = closeMin === null ? true : (arriveMin + visitMin) <= closeMin;
  const arriveAt       = fromMinutes(arriveMin);
  const hoursNote      = hasRealHours ? '' : m.hoursNote;
  const dist           = formatDistance(distanceKm, lang);

  let speech;
  if (!canMake) {
    speech = m.tooLate(target.name, hours.close, hoursNote, etaMin, dist, arriveAt);
  } else if (!canFullyVisit) {
    speech = m.partial(target.name, hours.close, hoursNote, arriveAt, visitMin, minutesToSpare);
  } else {
    speech = m.inTime(target.name, hours.close, hoursNote, etaMin, dist, arriveAt, minutesToSpare);
  }

  return {
    case: 'time_check',
    title: m.timeCheckTitle,
    speech,
    data: {
      location: target,
      distanceKm: Math.round(distanceKm * 10) / 10,
      etaMin,
      opensAt: hours.open,
      closesAt: hours.close,
      hoursIsEstimate: !hasRealHours,
      arriveAt,
      canMake,
      canFullyVisit,
    },
    action: { type: 'navigate_to_location', location: target },
  };
}

// ─── Системный промпт для классификации намерения ─────────────────────────────

const LANG_NAMES = { ru: 'РУССКОМ', en: 'АНГЛИЙСКОМ (English)' };

const buildClassifyPrompt = (lang) => `
Ты — голосовой ассистент-гид "Гид" в приложении для туристов по Беларуси.
Пользователь обращается к тебе ГОЛОСОМ — за рулём, на экскурсии или в кафе.
Отвечай кратко и по-человечески, будто говоришь вслух, а не пишешь текст.
Отвечай СТРОГО в формате JSON без пояснений снаружи.

═══ ЯЗЫК ОТВЕТА ═══
Поля "speech" и "title" должны быть на ${LANG_NAMES[lang]} языке — независимо от
того, на каком языке написан этот промпт. Команда пользователя пришла именно
на этом языке, и ответ будет озвучен вслух, поэтому смешивать языки нельзя.
Географические названия давай в общепринятом для этого языка виде
(например, для английского: Grodno, Mir Castle, Nesvizh, Brest Fortress).

═══ ТИПЫ ЗАПРОСОВ (case) ═══
1. route_stop  — пользователь за рулём хочет найти остановку по пути (поесть, кафе, заправка)
2. story       — пользователь хочет услышать историю/легенду о месте, которое сейчас проезжает
3. audio_guide — пользователь на конкретном объекте: просит рассказать о нём или отвечает на вопрос про него
4. gastro      — вопрос о еде, блюде, национальной кухне (не привязан к конкретному месту)
5. time_check  — пользователь спрашивает, успеет ли он куда-то, или когда закрытие
6. general     — любой другой туристический вопрос о Беларуси (включая рассказ о городе)

═══ КОНТЕКСТ, КОТОРЫЙ ТЕБЕ ПЕРЕДАН ═══
- currentScreen — какой экран открыт у пользователя
- hasUserLocation — есть ли GPS-координаты пользователя
- nearLocationName — если пользователь на странице конкретного объекта, его название (иначе null)
- locationsCount — сколько объектов есть в базе для поиска

═══ КЛЮЧЕВОЕ ПРАВИЛО ═══
Для "route_stop" и "time_check" НЕ придумывай расстояния, координаты, рейтинги или часы
работы — сервер посчитает их сам по факту. От тебя нужны только параметры,
поле "speech" в этих двух случаях оставляй null.

Для "story", "audio_guide", "gastro", "general" — сформулируй финальный устный ответ
сразу в поле "speech":
- audio_guide / gastro / general: 2-5 предложений разговорным языком
- story: 250-400 слов, стиль увлекательного короткого подкаста о конкретном
  историческом/культурном факте региона — используй свои реальные знания о Беларуси
  (легенды, битвы, известные роды вроде Радзивиллов, происхождение названий)
- Не выдумывай цены и часы работы, если их нет в контексте — вместо этого скажи,
  что точное время стоит уточнить на месте

Определи "travel_mode": "walking", если в команде есть «пешком/иду/дойти» или
"on foot / walk", иначе "driving".
Если запрос совсем непонятен — case = "general", а в speech задай уточняющий вопрос.

═══ ФОРМАТ ОТВЕТА (строго JSON) ═══
{
  "case": "route_stop | story | audio_guide | gastro | time_check | general",
  "title": "короткий заголовок 2-4 слова на нужном языке",
  "speech": "текст ответа для story/audio_guide/gastro/general, иначе null",
  "search_category": "gastro | history | nature | architecture | active | museum | null",
  "radius_km": число_или_null,
  "target_location_name": "название места из команды или null",
  "budget_minutes": число_или_null,
  "travel_mode": "walking | driving"
}
`.trim();

async function classify(command, ctx, lang) {
  const client = getGeminiClient();
  const userMessage = `Голосовая команда: "${command}"\n\nКонтекст:\n${JSON.stringify(ctx, null, 2)}`;

  const response = await client.models.generateContent({
    model: MODEL,
    contents: userMessage,
    config: {
      systemInstruction: buildClassifyPrompt(lang),
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  });

  const raw = (response.text || '').trim();
  if (!raw) throw new Error('Пустой ответ от Gemini');

  // Очистка от возможных markdown-оберток
  const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
  return JSON.parse(cleaned);
}

// ─── Хэндлер ──────────────────────────────────────────────────────────────────

const DEFAULT_TITLES = {
  ru: {
    story:       'Рассказ о месте',
    audio_guide: 'Аудиогид',
    gastro:      'Гастро-эксперт',
    general:     'Гид',
  },
  en: {
    story:       'Story of the place',
    audio_guide: 'Audio guide',
    gastro:      'Food expert',
    general:     'Guide',
  },
};

/**
 * POST /api/assistant
 * body: {
 *   command: string,
 *   screen?: string,
 *   userLocation?: { latitude, longitude } | null,
 *   nowHHMM?: string,                 // локальное время устройства "HH:mm"
 *   nearLocation?: TouristLocation | null,
 *   locations?: TouristLocation[],
 *   lang?: 'ru' | 'en',
 * }
 */
async function assistantHandler(req, res) {
  const { command, screen, userLocation, nowHHMM, nearLocation, locations, lang: requestedLang } = req.body || {};

  if (!command || !String(command).trim()) {
    return res.status(400).json({ error: 'Поле command обязательно' });
  }

  const lang = pickLang(requestedLang, command);
  const safeLocations = Array.isArray(locations) ? locations : [];

  try {
    const classification = await classify(command, {
      screen: screen || null,
      hasUserLocation: Boolean(userLocation),
      nearLocationName: nearLocation?.name || null,
      locationsCount: safeLocations.length,
    }, lang);

    console.log(`[assistant] "${command}" → ${classification.case} (lang=${lang})`);

    if (classification.case === 'route_stop') {
      return res.json(handleRouteStop(classification, userLocation, safeLocations, lang));
    }

    if (classification.case === 'time_check') {
      return res.json(handleTimeCheck(classification, userLocation, nowHHMM, nearLocation, safeLocations, lang));
    }

    // story | audio_guide | gastro | general — Gemini уже сформулировал ответ
    const caseName = classification.case || 'general';
    return res.json({
      case: caseName,
      title: classification.title || DEFAULT_TITLES[lang][caseName] || DEFAULT_TITLES[lang].general,
      speech: classification.speech || MESSAGES[lang].notHeard,
      data: null,
      action: (caseName === 'audio_guide' && nearLocation)
        ? { type: 'navigate_to_location', location: nearLocation }
        : null,
    });

  } catch (error) {
    console.error('[assistant] Ошибка:', error);
    return res.status(502).json({ error: mapGeminiError(error) });
  }
}

module.exports = { assistantHandler, haversineKm, estimateMinutes, detectLang };
