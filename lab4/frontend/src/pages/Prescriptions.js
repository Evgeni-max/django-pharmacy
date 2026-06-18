import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DateTimeDisplay from '../components/DateTimeDisplay';
import './Prescriptions.css';

// Функциональный компонент с декларативной функцией
function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    patientName: '',
    doctorName: '',
    medications: [{ medication: '', dosage: '', quantity: 1 }],
    expiryDate: ''
  });

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/prescriptions');
      setPrescriptions(response.data.data);
    } catch (error) {
      console.error('Ошибка загрузки рецептов:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMedicationChange = (index, field, value) => {
    const newMedications = [...formData.medications];
    newMedications[index][field] = value;
    setFormData(prev => ({
      ...prev,
      medications: newMedications
    }));
  };

  const handleAddMedication = () => {
    setFormData(prev => ({
      ...prev,
      medications: [...prev.medications, { medication: '', dosage: '', quantity: 1 }]
    }));
  };

  const handleRemoveMedication = (index) => {
    setFormData(prev => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Валидация перед отправкой
      const prescriptionData = {
        ...formData,
        medications: formData.medications.map(med => ({
          medication: med.medication.trim(),
          dosage: med.dosage.trim(),
          quantity: parseInt(med.quantity) || 1
        }))
      };

      // Проверка, что все поля заполнены
      if (!prescriptionData.patientName.trim() || !prescriptionData.doctorName.trim()) {
        alert('Заполните все обязательные поля');
        return;
      }

      if (!prescriptionData.expiryDate) {
        alert('Укажите срок действия рецепта');
        return;
      }

      let response;
      if (editId) {
        // Редактирование существующего рецепта
        response = await axios.put(`/api/prescriptions/${editId}`, prescriptionData);
      } else {
        // Создание нового рецепта
        response = await axios.post('/api/prescriptions', prescriptionData);
      }
      
      if (response.data.success) {
        setShowForm(false);
        setEditId(null);
        setFormData({
          patientName: '',
          doctorName: '',
          medications: [{ medication: '', dosage: '', quantity: 1 }],
          expiryDate: ''
        });
        fetchPrescriptions();
        alert(editId ? 'Рецепт успешно обновлен!' : 'Рецепт успешно создан!');
      }
    } catch (error) {
      console.error(editId ? 'Ошибка обновления рецепта:' : 'Ошибка создания рецепта:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.errors?.[0]?.msg || 
                          (editId ? 'Ошибка обновления рецепта. Проверьте правильность данных.' : 'Ошибка создания рецепта. Проверьте правильность ID лекарств.');
      alert(errorMessage);
    }
  };

  const handleEdit = (prescription) => {
    // Форматируем дату для input type="date"
    const expiryDate = prescription.expiryDate 
      ? new Date(prescription.expiryDate).toISOString().split('T')[0]
      : '';
    
    // Преобразуем medications для формы
    const medications = prescription.medications.map(med => ({
      medication: med.medication?.name || med.medication?._id || med.medication || '',
      dosage: med.dosage || '',
      quantity: med.quantity || 1
    }));

    setFormData({
      patientName: prescription.patientName || '',
      doctorName: prescription.doctorName || '',
      medications: medications.length > 0 ? medications : [{ medication: '', dosage: '', quantity: 1 }],
      expiryDate: expiryDate
    });
    setEditId(prescription._id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    setFormData({
      patientName: '',
      doctorName: '',
      medications: [{ medication: '', dosage: '', quantity: 1 }],
      expiryDate: ''
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот рецепт?')) {
      try {
        await axios.delete(`/api/prescriptions/${id}`);
        fetchPrescriptions();
      } catch (error) {
        console.error('Ошибка удаления рецепта:', error);
      }
    }
  };


  const statusLabels = {
    pending: 'Ожидает',
    verified: 'Проверен',
    rejected: 'Отклонен',
    fulfilled: 'Выполнен'
  };

  return (
    <div className="prescriptions">
      <div className="prescriptions-header">
        <h1 className="prescriptions-title">Рецепты</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="add-button"
          >
            Добавить рецепт
          </button>
        )}
      </div>


      {showForm && (
        <form onSubmit={handleSubmit} className="prescription-form">
          <h2>{editId ? 'Редактировать рецепт' : 'Новый рецепт'}</h2>
          
          <div className="form-group">
            <label>Имя пациента:</label>
            <input
              type="text"
              name="patientName"
              value={formData.patientName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Имя врача:</label>
            <input
              type="text"
              name="doctorName"
              value={formData.doctorName}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="medications-section">
            <label>Лекарства:</label>
            {formData.medications.map((med, index) => (
              <div key={index} className="medication-row">
                <input
                  type="text"
                  placeholder="Название лекарства (например: Парацетамол)"
                  value={med.medication}
                  onChange={(e) => handleMedicationChange(index, 'medication', e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Дозировка"
                  value={med.dosage}
                  onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Количество"
                  value={med.quantity}
                  onChange={(e) => handleMedicationChange(index, 'quantity', parseInt(e.target.value))}
                  min="1"
                  required
                />
                {formData.medications.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMedication(index)}
                    className="remove-button"
                  >
                    Удалить
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddMedication}
              className="add-medication-button"
            >
              Добавить лекарство
            </button>
          </div>

          <div className="form-group">
            <label>Срок действия:</label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-button">
              {editId ? 'Сохранить изменения' : 'Создать рецепт'}
            </button>
            <button 
              type="button" 
              onClick={handleCancel}
              className="cancel-button"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : prescriptions.length === 0 ? (
        <div className="no-results">Рецепты не найдены</div>
      ) : (
        <div className="prescriptions-list">
          {prescriptions.map((prescription) => (
            <div key={prescription._id} className="prescription-card">
              <div className="prescription-header">
                <h3>{prescription.patientName}</h3>
                <span className={`status-badge status-${prescription.status}`}>
                  {statusLabels[prescription.status]}
                </span>
              </div>
              <p><strong>Врач:</strong> {prescription.doctorName}</p>
              <div className="medications-list">
                <strong>Лекарства:</strong>
                {prescription.medications.map((med, index) => (
                  <div key={index} className="medication-item">
                    {med.medication?.name || med.medication} - {med.dosage} (x{med.quantity})
                  </div>
                ))}
              </div>
              <DateTimeDisplay date={prescription.createdAt} label="Дата создания" />
              <div className="prescription-actions">
                <button
                  onClick={() => handleEdit(prescription)}
                  className="edit-button"
                >
                  Редактировать
                </button>
                <button
                  onClick={() => handleDelete(prescription._id)}
                  className="delete-button"
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Prescriptions;

