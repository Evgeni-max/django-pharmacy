import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DateTimeDisplay from '../components/DateTimeDisplay';
import './MedicationDetail.css';

// Функциональный компонент с декларативной функцией
function MedicationDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [medication, setMedication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedication();
  }, [id]);

  const fetchMedication = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/medications/${id}`);
      setMedication(response.data.data);
    } catch (error) {
      console.error('Ошибка загрузки лекарства:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuyClick = async (medicationId) => {
    if (!isAuthenticated) {
      alert('Пожалуйста, войдите в систему для создания заказа');
      navigate('/login');
      return;
    }

    // Создание заказа с одним товаром
    try {
      const deliveryAddress = prompt('Введите адрес доставки:') || 'Самовывоз';
      if (!deliveryAddress) return;

      const orderData = {
        items: [{
          medication: medicationId,
          quantity: 1
        }],
        deliveryAddress: deliveryAddress,
        deliveryMethod: 'pickup'
      };

      await axios.post('/api/orders', orderData);
      alert('Заказ создан! Проверьте страницу "Заказы"');
      navigate('/orders');
    } catch (error) {
      console.error('Ошибка создания заказа:', error);
      const errorMessage = error.response?.data?.message || 'Ошибка создания заказа';
      alert(errorMessage);
    }
  };

  const categoryLabels = {
    antibiotic: 'Антибиотики',
    painkiller: 'Обезболивающие',
    vitamin: 'Витамины',
    antiviral: 'Противовирусные',
    antihistamine: 'Антигистаминные',
    other: 'Прочее'
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!medication) {
    return (
      <div className="error">
        <p>Лекарство не найдено</p>
        <Link to="/catalog" className="back-link">
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  return (
    <div className="medication-detail">
      <Link to="/catalog" className="back-link">
        ← Вернуться в каталог
      </Link>

      <div className="medication-detail-content">
        <div className="medication-detail-image">
          {medication.imageUrl ? (
            <img src={medication.imageUrl} alt={medication.name} />
          ) : (
            <div className="medication-placeholder">Нет фото</div>
          )}
        </div>

        <div className="medication-detail-info">
          <h1 className="medication-detail-name">{medication.name}</h1>
          
          <div className="medication-detail-badges">
            <span className="category-badge">
              {categoryLabels[medication.category]}
            </span>
            {medication.prescriptionRequired && (
              <span className="prescription-badge">По рецепту</span>
            )}
          </div>

          <div className="medication-detail-price">
            {medication.price} руб.
          </div>

          {isAuthenticated && (
            <button
              onClick={() => handleBuyClick(medication._id)}
              className="buy-button-detail"
            >
              Купить
            </button>
          )}

          <div className="medication-detail-section">
            <h2>Описание</h2>
            <p>{medication.description}</p>
          </div>

          <div className="medication-detail-section">
            <h2>Информация</h2>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Производитель:</span>
                <span className="info-value">{medication.manufacturer}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Срок годности:</span>
                <span className="info-value">
                  {new Date(medication.expiryDate).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">На складе:</span>
                <span className="info-value">{medication.stockQuantity} шт.</span>
              </div>
            </div>
          </div>

          <div className="medication-detail-section">
            <DateTimeDisplay date={medication.createdAt} label="Дата добавления" />
            <DateTimeDisplay date={medication.updatedAt} label="Дата изменения" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default MedicationDetail;

