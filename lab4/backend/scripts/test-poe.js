const axios = require('axios');
require('dotenv').config();

async function testPoe() {
  console.log('Проверка POE API...\n');
  console.log('API URL:', process.env.POE_API_URL || 'https://api.poe.com/v1/chat/completions');
  console.log('Model:', process.env.POE_MODEL || 'gpt-4');
  console.log('API Key:', process.env.POE_API_KEY ? `${process.env.POE_API_KEY.substring(0, 10)}...` : 'НЕ НАЙДЕН');
  console.log('');

  if (!process.env.POE_API_KEY) {
    console.error('❌ POE_API_KEY не найден в .env файле!');
    process.exit(1);
  }

  try {
    const response = await axios.post(
      process.env.POE_API_URL || 'https://api.poe.com/v1/chat/completions',
      {
        model: process.env.POE_MODEL || 'gpt-4',
        messages: [{ role: 'user', content: 'Привет' }]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.POE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 60000
      }
    );
    
    console.log('✅ POE API работает!');
    console.log('Ответ:', response.data.choices[0].message.content);
    console.log('\nИспользовано токенов:', response.data.usage.total_tokens);
  } catch (error) {
    console.error('❌ Ошибка:', error.response?.status, error.response?.statusText);
    if (error.response?.data) {
      console.error('Детали:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Сообщение:', error.message);
    }
    
    if (error.response?.status === 401) {
      console.error('\n💡 Совет: Проверьте правильность POE_API_KEY в .env файле');
    } else if (error.response?.status === 404) {
      console.error('\n💡 Совет: Проверьте правильность POE_API_URL в .env файле');
    }
    
    process.exit(1);
  }
}

testPoe();

