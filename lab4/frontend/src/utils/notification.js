// Утилита для уведомлений с использованием setTimeout для автоскрытия

let notificationTimeout = null;

export const showNotification = (message, type = 'info', duration = 3000) => {
  // Удаление предыдущего уведомления, если оно есть
  const existingNotification = document.querySelector('.notification');
  if (existingNotification) {
    existingNotification.remove();
    if (notificationTimeout) {
      clearTimeout(notificationTimeout);
    }
  }

  // Создание нового уведомления
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;

  // Стили для уведомления
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background-color: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    max-width: 400px;
  `;

  // Добавление анимации
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }
  `;
  if (!document.querySelector('#notification-styles')) {
    style.id = 'notification-styles';
    document.head.appendChild(style);
  }

  document.body.appendChild(notification);

  // Автоматическое скрытие через setTimeout
  notificationTimeout = setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, duration);

  // Сохранение состояния таймера в localStorage
  localStorage.setItem('lastNotification', JSON.stringify({
    message,
    type,
    timestamp: Date.now()
  }));
};

export const showSuccess = (message) => showNotification(message, 'success');
export const showError = (message) => showNotification(message, 'error');
export const showInfo = (message) => showNotification(message, 'info');

