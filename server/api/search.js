const { getGeminiClient } = require('../geminiClient');
const { lookupPlaces, key } = require('./placeSources');

const INSTRUCTIONS = `Ты разбираешь запросы о туризме по Беларуси на русском. Верни один JSON.
mode: "places" для подбора мест, "answer" для общих вопросов, "clarify" только когда нужно уточнение.
answer и clarification: текст только для соответствующего режима. Для вопросов про актуальные данные конкретного объекта выбирай places.
Для places верни term (краткий запрос в русской Википедии с темой и географией), city (город в именительном падеже, только если указан),
category (history, nature, architecture, museum, gastro, active или пусто), titles (до 5 точных названий подходящих статей),
catalogIds (только подходящие ID из каталога), namedOnly (true, если пользователь спрашивает про одно конкретное место).
Для namedOnly включи в titles это место. Не выдумывай цены, часы, ссылки или фотографии.`;

const strings = (values, limit) => Array.isArray(values)
  ? values.filter(v => typeof v === 'string' && v.trim()).slice(0, limit).map(v => v.trim().replace(/[|\r\n]/g, ' ').slice(0, 150)) : [];
const clean = value => strings([value], 1)[0] || '';

function matchingCatalog(query, catalog) {
  const words = key(query).split(' ').filter(w => w.length > 2);
  return catalog.filter(place => {
    const name = key(place.name);
    return name && (key(query).includes(name) || words.some(w => name.split(' ').includes(w)));
  });
}

async function planSearch(query, catalog) {
  const client = getGeminiClient();
  const response = await client.models.generateContent({
    model: 'gemini-2.5-flash', contents: JSON.stringify({ query, catalog: catalog.map(({ id, name, category, city }) => ({ id, name, category, city })) }),
    config: { systemInstruction: INSTRUCTIONS, responseMimeType: 'application/json', temperature: 0.1, httpOptions: { timeout: 15000 } },
  });
  return JSON.parse(response.text);
}

// Always query the providers first. Keep a small last-known response for transient outages.
const recent = new Map();
const MAX_AGE = 24 * 60 * 60 * 1000;

function catalogPlace(place) {
  const url = place.imageUrl;
  const suitable = typeof url === 'string' && /^https?:\/\//i.test(url) &&
    !place.fallbackImage && !/^mock\d+$/.test(place.id) && !/source\.unsplash\.com/i.test(url);
  return { ...place, imageUrl: suitable ? url : null, sourceName: 'Каталог TravelBy' };
}

async function smartSearchHandler(req, res) {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 1200) : '';
  if (!query) return res.status(400).json({ error: 'Введите запрос.' });
  const catalog = (Array.isArray(req.body.locations) ? req.body.locations : []).filter(p => p && typeof p.name === 'string');
  let plan;
  try { plan = await planSearch(query, catalog); } catch {
    // A provider outage still leaves full-text internet and catalog search available.
    plan = {};
  }
  if (plan?.mode === 'answer' && plan.answer) return res.json({ title: 'Ответ на вопрос', answer: plan.answer, source: 'answer', locations: [] });
  if (plan?.mode === 'clarify' && plan.clarification) return res.json({ clarification: plan.clarification, cleaned_text: query });
  const ids = new Set(strings(plan?.catalogIds, 12));
  const selected = Array.isArray(plan?.catalogIds) ? catalog.filter(p => ids.has(p.id)) : matchingCatalog(query, catalog);
  const titles = strings([...(strings(plan?.titles, 5)), ...selected.map(p => p.name)], 9);
  const { points, incomplete } = await lookupPlaces({ titles, query, term: clean(plan?.term) || clean(query),
    city: clean(plan?.city), category: clean(plan?.category), namedOnly: plan?.namedOnly === true });
  const fetchedAt = new Date();
  const cacheKey = key(query);
  let internet = points;
  let retrievedAt = fetchedAt;
  if (points.length && !incomplete) {
    recent.delete(cacheKey);
    recent.set(cacheKey, { points, time: fetchedAt });
    if (recent.size > 100) recent.delete(recent.keys().next().value);
  } else if (!points.length && incomplete) {
    const last = recent.get(cacheKey);
    if (last && fetchedAt - last.time < MAX_AGE) {
      internet = last.points;
      retrievedAt = last.time;
    }
  }
  const locations = [];
  const seen = new Set();
  for (const point of internet) {
    const original = catalog.find(p => key(p.name) === key(point.name) && (!Number.isFinite(p.latitude) ||
      (Math.abs(p.latitude - point.latitude) < 0.04 && Math.abs(p.longitude - point.longitude) < 0.07)));
    const name = key(point.name);
    if (seen.has(name)) continue;
    seen.add(name);
    const local = original && catalogPlace(original);
    locations.push({ ...local, ...point, id: original?.id || point.id, category: original?.category || point.category,
      imageUrl: point.imageUrl || local?.imageUrl || null });
  }
  for (const loc of selected) {
    if (!seen.has(key(loc.name))) { locations.push(catalogPlace(loc)); seen.add(key(loc.name)); }
  }
  const found = locations.slice(0, 8);
  let description = found.length ? '' : 'Мест по этому запросу не найдено. Попробуйте уточнить название или город.';
  if (incomplete) description = found.length ? 'Часть интернет-источников недоступна. Показаны доступные результаты.'
    : 'Не удалось получить места из интернет-источников. Повторите поиск позже или уточните запрос.';
  if (retrievedAt !== fetchedAt) description = 'Источники временно недоступны. Показаны результаты предыдущего поиска.';
  return res.json({ title: query, description, locations: found, checkedAt: retrievedAt.toISOString(),
    source: found.some(p => p.sourceUrl) ? 'internet' : 'db' });
}
module.exports = { smartSearchHandler };
