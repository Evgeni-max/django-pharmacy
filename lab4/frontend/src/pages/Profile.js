import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

// Функциональный компонент с декларативной функцией
function Profile() {
  const { user } = useAuth();

  return (
    <div className="profile">
      <h1 className="profile-title">Профиль</h1>
      
      <div className="profile-card">
        <div className="profile-info">
          <div className="info-row">
            <span className="info-label">Имя пользователя:</span>
            <span className="info-value">{user?.username}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Email:</span>
            <span className="info-value">{user?.email}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Роль:</span>
            <span className="info-value">
              {user?.role === 'customer' ? 'Покупатель' : 
               user?.role === 'employee' ? 'Сотрудник' : 'Администратор'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;

