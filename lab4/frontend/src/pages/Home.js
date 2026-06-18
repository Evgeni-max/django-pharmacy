import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DateTimeDisplay from '../components/DateTimeDisplay';
import './Home.css';

// Функциональный компонент с декларативной функцией
function Home() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <h1 className="hero-title">Добро пожаловать в аптеку</h1>
        <p className="hero-subtitle">
          Мы предлагаем широкий ассортимент лекарственных препаратов и медицинских товаров
        </p>
        <Link to="/catalog" className="hero-button">
          Перейти в каталог
        </Link>
      </section>

      <section className="timezone-section">
        <h2>Текущее время</h2>
        <DateTimeDisplay date={currentTime} label="Текущая дата и время" />
      </section>

      <section className="features">
        <div className="features-grid">
          <div className="feature-card">
            <h3>Широкий ассортимент</h3>
            <p>Более 1000 наименований лекарственных препаратов</p>
          </div>
          <div className="feature-card">
            <h3>Онлайн рецепты</h3>
            <p>Загружайте рецепты и получайте лекарства быстро</p>
          </div>
          <div className="feature-card">
            <h3>Доставка</h3>
            <p>Быстрая доставка по всему городу</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

