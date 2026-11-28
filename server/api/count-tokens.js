const { getGeminiClient } = require('../geminiClient');
const llamaTokenizer = require('llama3-tokenizer-js').default;

async function countTokensHandler(req, res) {
  try {
    const { text, model = 'gemini-2.5-flash' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Поле "text" обязательно в JSON запросе.' });
    }

    // Если запрошена модель Llama (подсчет идет локально)
    if (model.includes('llama')) {
      const tokens = llamaTokenizer.encode(text);
      return res.json({
        success: true,
        totalTokens: tokens.length,
        model: model,
        method: 'local_tokenizer'
      });
    }

    // В противном случае используем Gemini API
    const client = getGeminiClient();

    // Используем countTokens для подсчета токенов без генерации ответа
    const response = await client.models.countTokens({
      model: model,
      contents: text,
    });

    res.json({
      success: true,
      totalTokens: response.totalTokens,
    });
  } catch (error) {
    console.error('Ошибка при подсчете токенов:', error);
    res.status(500).json({ error: 'Ошибка сервера при подсчете токенов', details: error.message });
  }
}

module.exports = { countTokensHandler };
