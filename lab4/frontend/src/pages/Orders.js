import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DateTimeDisplay from '../components/DateTimeDisplay';
import './Orders.css';

// Функциональный компонент с декларативной функцией
function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingStatuses, setTrackingStatuses] = useState({});

  useEffect(() => {
    fetchOrders();
    // Запуск отслеживания доставки для всех заказов
    const interval = setInterval(() => {
      orders.forEach(order => {
        if (order.deliveryMethod === 'courier' && order.status !== 'delivered' && order.status !== 'cancelled') {
          trackDelivery(order._id);
        }
      });
    }, 5000); // Проверка каждые 5 секунд

    return () => clearInterval(interval);
  }, [orders.length]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/orders');
      setOrders(response.data.data);
      
      // Инициализация статусов отслеживания
      const statuses = {};
      response.data.data.forEach(order => {
        if (order.trackingNumber) {
          statuses[order._id] = order.deliveryStatus || 'preparing';
        }
      });
      setTrackingStatuses(statuses);
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error);
    } finally {
      setLoading(false);
    }
  };

  // Асинхронная функция для отслеживания доставки с использованием XMLHttpRequest
  const trackDelivery = (orderId) => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      xhr.open('GET', `/api/orders/${orderId}`, true);
      xhr.setRequestHeader('Authorization', `Bearer ${localStorage.getItem('token')}`);
      
      xhr.onprogress = () => {
        // Отслеживание прогресса запроса
        console.log('Загрузка данных о доставке...');
      };
      
      xhr.onload = () => {
        if (xhr.status === 200) {
          const order = JSON.parse(xhr.responseText).data;
          setTrackingStatuses(prev => ({
            ...prev,
            [orderId]: order.deliveryStatus
          }));
          
          // Обновление заказа в списке
          setOrders(prevOrders => 
            prevOrders.map(o => o._id === orderId ? order : o)
          );
          
          resolve(order);
        } else {
          reject(new Error('Ошибка загрузки'));
        }
      };
      
      xhr.onerror = () => {
        reject(new Error('Ошибка сети'));
      };
      
      xhr.send();
    });
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`/api/orders/${orderId}`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      console.error('Ошибка обновления статуса:', error);
    }
  };

  const statusLabels = {
    pending: 'Ожидает',
    processing: 'Обрабатывается',
    shipped: 'Отправлен',
    delivered: 'Доставлен',
    cancelled: 'Отменен'
  };

  const deliveryStatusLabels = {
    preparing: 'Готовится',
    in_transit: 'В пути',
    out_for_delivery: 'Доставляется',
    delivered: 'Доставлен',
    failed: 'Ошибка доставки'
  };

  return (
    <div className="orders">
      <h1 className="orders-title">Заказы</h1>

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : orders.length === 0 ? (
        <div className="no-results">Заказы не найдены</div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <h3>Заказ #{order._id.slice(-6)}</h3>
                <span className={`status-badge status-${order.status}`}>
                  {statusLabels[order.status]}
                </span>
              </div>

              <div className="order-items">
                <strong>Товары:</strong>
                {order.items.map((item, index) => (
                  <div key={index} className="order-item">
                    {item.medication?.name || item.medication} - 
                    {item.quantity} шт. x {item.price} руб.
                  </div>
                ))}
              </div>

              <div className="order-info">
                <p><strong>Сумма:</strong> {order.totalAmount} руб.</p>
                <p><strong>Адрес доставки:</strong> {order.deliveryAddress}</p>
                <p><strong>Способ доставки:</strong> {
                  order.deliveryMethod === 'pickup' ? 'Самовывоз' :
                  order.deliveryMethod === 'courier' ? 'Курьер' : 'Почта'
                }</p>
                {order.trackingNumber && (
                  <p><strong>Номер отслеживания:</strong> {order.trackingNumber}</p>
                )}
                {order.deliveryMethod === 'courier' && trackingStatuses[order._id] && (
                  <p><strong>Статус доставки:</strong> 
                    <span className={`delivery-status status-${trackingStatuses[order._id]}`}>
                      {deliveryStatusLabels[trackingStatuses[order._id]]}
                    </span>
                  </p>
                )}
              </div>

              <DateTimeDisplay date={order.createdAt} label="Дата создания" />
              <DateTimeDisplay date={order.updatedAt} label="Дата изменения" />

              {user?.role === 'employee' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                <div className="order-actions">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="status-select"
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;

