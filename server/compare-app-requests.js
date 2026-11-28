const llamaTokenizer = require('llama3-tokenizer-js').default;

// 1. Системный промпт (единый для всех запросов)
const systemPrompt = `Ты профессиональный туристический гид по Беларуси.
Твоя задача — анализировать предпочтения пользователя и список доступных локаций, чтобы составить оптимальный маршрут.
Ты должен учитывать время работы, рейтинг и логистику.
Возвращай ответ в строго заданном формате.`;

const systemTokens = llamaTokenizer.encode(systemPrompt).length;

// 2. Массив из 6 сценариев (запросов)
const requests = [
  {
    title: "Запрос 1: Простой поиск по городу",
    inputJson: JSON.stringify({ query: "Где погулять вечером в Минске?" }, null, 2),
    inputToon: `query Где погулять вечером в Минске?`,
    outputJson: JSON.stringify({ results: ["Октябрьская улица", "Зыбицкая", "Немига"] }, null, 2),
    outputToon: `results "Октябрьская улица" Зыбицкая Немига`
  },
  {
    title: "Запрос 2: Поиск с передачей найденных локаций",
    inputJson: JSON.stringify({ 
      query: "Исторические замки", 
      locations: [
        { id: "1", name: "Мирский замок", category: "История" }, 
        { id: "2", name: "Несвижский замок", category: "Архитектура" }
      ] 
    }, null, 2),
    inputToon: `query Исторические замки\nlocations\n  id name category\n  1 "Мирский замок" История\n  2 "Несвижский замок" Архитектура`,
    outputJson: JSON.stringify({ selected: ["1", "2"], reason: "Оба замка отлично подходят для изучения истории." }, null, 2),
    outputToon: `selected 1 2\nreason "Оба замка отлично подходят для изучения истории."`
  },
  {
    title: "Запрос 3: Генерация тура на 1 день",
    inputJson: JSON.stringify({ preferences: { days: 1, budget: 100, travel_format: "пешком" } }, null, 2),
    inputToon: `preferences\n  days 1\n  budget 100\n  travel_format пешком`,
    outputJson: JSON.stringify({ 
      tour_title: "Пешком по столице",
      days: [{ day: 1, locations: ["Площадь Победы", "Парк Горького"], description: "Классический маршрут по центру" }] 
    }, null, 2),
    outputToon: `tour_title "Пешком по столице"\ndays\n  day locations description\n  1 "Площадь Победы, Парк Горького" "Классический маршрут по центру"`
  },
  {
    title: "Запрос 4: Тур на выходные (2 дня) с включением локации",
    inputJson: JSON.stringify({ 
      preferences: { days: 2, interests: ["природа"] }, 
      locations: [{ id: "3", name: "Беловежская пуща", category: "Природа" }] 
    }, null, 2),
    inputToon: `preferences\n  days 2\n  interests природа\nlocations\n  id name category\n  3 "Беловежская пуща" Природа`,
    outputJson: JSON.stringify({ 
      days: [
        { day: 1, locations: ["Беловежская пуща"], description: "Изучение заповедника" }, 
        { day: 2, locations: ["Брестская крепость"], description: "Исторический Брест" }
      ] 
    }, null, 2),
    outputToon: `days\n  day locations description\n  1 "Беловежская пуща" "Изучение заповедника"\n  2 "Брестская крепость" "Исторический Брест"`
  },
  {
    title: "Запрос 5: Гастрономический поиск (детальный)",
    inputJson: JSON.stringify({ query: "Вкусный ужин до 50 рублей в историческом центре Гродно" }, null, 2),
    inputToon: `query "Вкусный ужин до 50 рублей в историческом центре Гродно"`,
    outputJson: JSON.stringify({ results: [{ name: "Кронон", price: "от 45 руб", type: "Ресторан" }] }, null, 2),
    outputToon: `results\n  name price type\n  Кронон "от 45 руб" Ресторан`
  },
  {
    title: "Запрос 6: Большой тур (3 дня)",
    inputJson: JSON.stringify({ 
      preferences: { days: 3, format: "на авто", interests: ["архитектура", "природа"] }, 
      locations: [{ id: "1", name: "Мир" }, { id: "2", name: "Несвиж" }] 
    }, null, 2),
    inputToon: `preferences\n  days 3\n  format "на авто"\n  interests архитектура природа\nlocations\n  id name\n  1 Мир\n  2 Несвиж`,
    outputJson: JSON.stringify({ 
      tour_title: "Большое путешествие",
      days: [
        { day: 1, locations: ["Мир"], description: "Старт маршрута" },
        { day: 2, locations: ["Несвиж"], description: "Продолжение осмотра" },
        { day: 3, locations: ["Минск"], description: "Возвращение" }
      ] 
    }, null, 2),
    outputToon: `tour_title "Большое путешествие"\ndays\n  day locations description\n  1 Мир "Старт маршрута"\n  2 Несвиж "Продолжение осмотра"\n  3 Минск Возвращение`
  }
];

function countTokens(text) {
  return llamaTokenizer.encode(text).length;
}

let globalJsonTokens = 0;
let globalToonTokens = 0;

console.log('===============================================================');
console.log('=== Сравнение 6 полных запросов: Системный + Вход + Выход ===');
console.log('===============================================================\n');

console.log(`[Системный промпт (передается в каждом запросе)]`);
console.log(`Текст: "${systemPrompt.substring(0, 60)}..."`);
console.log(`Токенов: ${systemTokens}\n`);

requests.forEach((req, index) => {
  console.log(`\n--- ${req.title} ---`);
  
  const inJson = countTokens(req.inputJson);
  const inToon = countTokens(req.inputToon);
  
  const outJson = countTokens(req.outputJson);
  const outToon = countTokens(req.outputToon);
  
  const totalJson = systemTokens + inJson + outJson;
  const totalToon = systemTokens + inToon + outToon;
  
  globalJsonTokens += totalJson;
  globalToonTokens += totalToon;
  
  console.log(`Вход (Input):`);
  console.log(`  JSON: ${inJson} токенов | TOON: ${inToon} токенов (Экономия: ${inJson - inToon})`);
  
  console.log(`Выход (Output):`);
  console.log(`  JSON: ${outJson} токенов | TOON: ${outToon} токенов (Экономия: ${outJson - outToon})`);
  
  console.log(`Итого на 1 цикл запроса (Системный + Вход + Выход):`);
  console.log(`  JSON формат: ${totalJson} токенов`);
  console.log(`  TOON формат: ${totalToon} токенов`);
  console.log(`  Экономия на запросе: ${totalJson - totalToon} токенов (${Math.round((1 - totalToon / totalJson) * 100)}%)`);
});

console.log('\n===============================================================');
console.log('=== ОБЩИЙ ИТОГ ЗА 6 ЗАПРОСОВ ===');
console.log('===============================================================');
console.log(`Всего потрачено (включая системный промпт 6 раз):`);
console.log(`  Если использовать JSON: ${globalJsonTokens} токенов`);
console.log(`  Если использовать TOON: ${globalToonTokens} токенов`);
console.log(`Общая экономия: ${globalJsonTokens - globalToonTokens} токенов (${Math.round((1 - globalToonTokens / globalJsonTokens) * 100)}%)`);
