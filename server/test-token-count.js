const textToAnalyze = process.argv[2] || "Привет! Сколько токенов в этом запросе?";
const model = "llama-3.3-70b-versatile";

async function checkTokens() {
  try {
    console.log(`Отправляем запрос на подсчет токенов для текста: "${textToAnalyze}"\n`);
    
    const response = await fetch('http://localhost:3000/api/count-tokens', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: textToAnalyze,
        model: model
      })
    });

    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Количество токенов: ${data.totalTokens}`);
    } else {
      console.error(`❌ Ошибка:`, data);
    }
  } catch (error) {
    console.error('Ошибка при выполнении запроса:', error.message);
  }
}

checkTokens();
