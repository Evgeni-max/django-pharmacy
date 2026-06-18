import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

// Функциональный компонент со стрелочной функцией
const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const handleMenuToggle = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={handleLinkClick}>
          Аптека
        </Link>
        
        <button 
          className="navbar-toggle"
          onClick={handleMenuToggle}
          aria-label="Переключить меню"
        >
          <span className={isMenuOpen ? 'hamburger open' : 'hamburger'}></span>
        </button>

        <ul className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <Link to="/" className="navbar-link" onClick={handleLinkClick}>
              Главная
            </Link>
          </li>
          <li className="navbar-item">
            <Link to="/catalog" className="navbar-link" onClick={handleLinkClick}>
              Каталог
            </Link>
          </li>
          {isAuthenticated && (
            <li className="navbar-item">
              <Link to="/consultation" className="navbar-link" onClick={handleLinkClick}>
                Консультация
              </Link>
            </li>
          )}
          
          {isAuthenticated ? (
            <>
              <li className="navbar-item">
                <Link to="/prescriptions" className="navbar-link" onClick={handleLinkClick}>
                  Рецепты
                </Link>
              </li>
              <li className="navbar-item">
                <Link to="/orders" className="navbar-link" onClick={handleLinkClick}>
                  Заказы
                </Link>
              </li>
              {user?.role === 'employee' && (
                <li className="navbar-item">
                  <Link to="/inventory" className="navbar-link" onClick={handleLinkClick}>
                    Инвентарь
                  </Link>
                </li>
              )}
              <li className="navbar-item">
                <Link to="/profile" className="navbar-link" onClick={handleLinkClick}>
                  Профиль
                </Link>
              </li>
              <li className="navbar-item">
                <button className="navbar-button" onClick={handleLogout}>
                  Выйти
                </button>
              </li>
            </>
          ) : (
            <>
              <li className="navbar-item">
                <Link to="/login" className="navbar-link" onClick={handleLinkClick}>
                  Вход
                </Link>
              </li>
              <li className="navbar-item">
                <Link to="/register" className="navbar-link" onClick={handleLinkClick}>
                  Регистрация
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

