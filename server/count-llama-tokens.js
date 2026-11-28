const tokenizer = require('llama3-tokenizer-js').default;

const MODEL = 'llama-3.3-70b-versatile';

function countLlamaTokens(text) {
  const encoded = tokenizer.encode(text);
  return encoded.length;
}

const textToAnalyze = process.argv[2] || "Привет! Сколько токенов в этом запросе для модели Llama 3.3?";

try {
  console.log(`Модель: ${MODEL}`);
  console.log(`Текст: "${textToAnalyze}"\n`);
  
  const tokenCount = countLlamaTokens(textToAnalyze);
  
  console.log(`✅ Количество токенов: ${tokenCount}`);
} catch (error) {
  console.error('❌ Ошибка при подсчете токенов:', error.message);
}
