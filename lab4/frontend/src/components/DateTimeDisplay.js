import React, { useState, useEffect } from 'react';
import './DateTimeDisplay.css';

// Функциональный компонент с хуком useEffect
const DateTimeDisplay = ({ date, label }) => {
  const [localTime, setLocalTime] = useState('');
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    if (!date) return;

    const updateTimes = () => {
      const dateObj = new Date(date);
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      
      setLocalTime(
        dateObj.toLocaleString('ru-RU', {
          timeZone: userTimezone,
          dateStyle: 'long',
          timeStyle: 'medium'
        })
      );
      
      setUtcTime(
        dateObj.toLocaleString('ru-RU', {
          timeZone: 'UTC',
          dateStyle: 'long',
          timeStyle: 'medium'
        }) + ' UTC'
      );
    };

    updateTimes();
    const interval = setInterval(updateTimes, 1000);
    
    return () => clearInterval(interval);
  }, [date]);

  if (!date) return null;

  return (
    <div className="datetime-display">
      {label && <span className="datetime-label">{label}:</span>}
      <div className="datetime-values">
        <div className="datetime-item">
          <span className="datetime-timezone">Локальное время ({Intl.DateTimeFormat().resolvedOptions().timeZone}):</span>
          <span className="datetime-value">{localTime}</span>
        </div>
        <div className="datetime-item">
          <span className="datetime-timezone">UTC:</span>
          <span className="datetime-value">{utcTime}</span>
        </div>
      </div>
    </div>
  );
};

export default DateTimeDisplay;

