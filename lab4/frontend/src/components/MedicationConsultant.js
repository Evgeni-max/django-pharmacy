import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './MedicationConsultant.css';

// Функциональный компонент с useState для консультации по медикаментам
const MedicationConsultant = () => {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Здравствуйте! Я ваш консультант по медикаментам. Чем могу помочь? Вы можете спросить о лекарствах, их применении, противопоказаниях, дозировках и многом другом.'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || loading) return;

    if (!isAuthenticated) {
      alert('Пожалуйста, войдите в систему для использования консультации');
      return;
    }

    const userMessage = {
      role: 'user',
      content: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await axios.post('/api/ai/chat', {
        message: inputMessage,
        history: messages.slice(-10) // Последние 10 сообщений для контекста
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.data.data.message
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Ошибка чата:', error);
      
      let errorMessage = 'Извините, произошла ошибка при обработке вашего запроса.';
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        if (status === 500 && data?.message?.includes('POE API')) {
          errorMessage = 'Ошибка подключения к POE API. Проверьте настройки API ключа в .env файле.';
        } else if (status === 401) {
          errorMessage = 'Ошибка авторизации. Пожалуйста, войдите заново.';
        } else {
          errorMessage = data?.message || errorMessage;
        }
      } else if (error.request) {
        errorMessage = 'Не удалось подключиться к серверу. Проверьте подключение к интернету.';
      }
      
      const errorMsg = {
        role: 'assistant',
        content: errorMessage,
        error: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Здравствуйте! Я ваш консультант по медикаментам. Чем могу помочь?'
      }
    ]);
  };

  return (
    <div className="medication-consultant">
      <div className="consultant-header">
        <h2 className="consultant-title">Консультация по медикаментам</h2>
        <button onClick={handleClear} className="clear-chat-button">
          Очистить чат
        </button>
      </div>

      <div className="messages-container">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`message ${message.role === 'user' ? 'user-message' : 'assistant-message'} ${message.error ? 'error-message' : ''}`}
          >
            <div className="message-content">
              {message.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="message assistant-message">
            <div className="message-content">
              <span className="typing-indicator">Печатает...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="chat-input-form">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={isAuthenticated ? "Задайте вопрос о медикаментах..." : "Войдите для использования консультации"}
          disabled={loading || !isAuthenticated}
          className="chat-input"
        />
        <button
          type="submit"
          disabled={loading || !inputMessage.trim() || !isAuthenticated}
          className="send-button"
        >
          Отправить
        </button>
      </form>
    </div>
  );
};

export default MedicationConsultant;

