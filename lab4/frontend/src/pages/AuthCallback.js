import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// Компонент для обработки OAuth callback
function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { fetchUser } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      // Сохраняем токен
      localStorage.setItem('token', token);
      
      // Устанавливаем заголовок для axios
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Получаем данные пользователя
      fetchUser()
        .then(() => {
          // Редирект на главную после успешной аутентификации
          navigate('/', { replace: true });
        })
        .catch((error) => {
          console.error('Ошибка получения данных пользователя:', error);
          navigate('/login?error=auth_failed', { replace: true });
        });
    } else {
      // Если токена нет, редирект на страницу входа
      navigate('/login?error=no_token', { replace: true });
    }
  }, [navigate, searchParams, fetchUser]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh' 
    }}>
      <div>Вход выполняется...</div>
    </div>
  );
}

export default AuthCallback;

