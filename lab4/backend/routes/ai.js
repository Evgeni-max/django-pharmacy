const express = require('express');
const router = express.Router();
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');

// Чат-консультация по медикаментам через POE API
router.post('/chat', protect, [
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Сообщение не может быть пустым')
    .isLength({ max: 2000 })
    .withMessage('Сообщение не должно превышать 2000 символов')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const poeApiKey = process.env.POE_API_KEY;
    if (!poeApiKey) {
      return res.status(500).json({
        success: false,
        message: 'POE API ключ не настроен'
      });
    }

    const { message, history = [] } = req.body;

    // Подготовка системного промпта для консультанта по медикаментам
    const systemPrompt = `Ты профессиональный консультант по медикаментам в аптеке. 
Твоя задача - помогать клиентам с вопросами о лекарствах, их применении, дозировках, противопоказаниях, взаимодействии с другими препаратами.
Отвечай профессионально, но понятно. Если не уверен в ответе, рекомендую обратиться к врачу.
Отвечай на русском языке.`;

    // Формирование истории сообщений
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      { role: 'user', content: message }
    ];

    // Запрос к POE API
    const poeApiUrl = process.env.POE_API_URL || 'https://api.poe.com/v1/chat/completions';
    const poeModel = process.env.POE_MODEL || 'gpt-4';
    
    const poeResponse = await axios.post(
      poeApiUrl,
      {
        model: poeModel,
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${poeApiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 60000 // 60 секунд
      }
    );

    const responseText = poeResponse.data.choices[0].message.content;

    res.json({
      success: true,
      data: {
        message: responseText
      }
    });

  } catch (error) {
    console.error('Ошибка при запросе к POE API:', error);
    console.error('Детали ошибки:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method
      }
    });
    
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      // Детальная обработка ошибок
      if (status === 401) {
        return res.status(401).json({
          success: false,
          message: 'Неверный POE API ключ. Проверьте POE_API_KEY в .env файле.'
        });
      } else if (status === 404) {
        return res.status(404).json({
          success: false,
          message: 'POE API endpoint не найден. Проверьте POE_API_URL в .env файле.'
        });
      } else if (status === 429) {
        return res.status(429).json({
          success: false,
          message: 'Превышен лимит запросов к POE API. Попробуйте позже.'
        });
      }
      
      return res.status(status).json({
        success: false,
        message: `Ошибка POE API: ${data?.error?.message || data?.message || error.message}`,
        details: process.env.NODE_ENV === 'development' ? data : undefined
      });
    }

    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      return res.status(503).json({
        success: false,
        message: 'Не удалось подключиться к POE API. Проверьте интернет-соединение и URL API.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Ошибка при обработке запроса. Проверьте настройки POE API в .env файле.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

