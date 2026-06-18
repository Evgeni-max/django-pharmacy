import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Catalog.css';

// Функциональный компонент с декларативной функцией
function Catalog() {
  const { isAuthenticated } = useAuth();
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchMedications();
  }, [searchTerm, category, sortBy, sortOrder, page]);

  const fetchMedications = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchTerm || undefined,
        category: category || undefined,
        sortBy,
        sortOrder,
        page,
        limit: 10
      };

      const response = await axios.get('/api/medications', { params });
      setMedications(response.data.data);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Ошибка загрузки лекарств:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handleSortOrderChange = (e) => {
    setSortOrder(e.target.value);
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyClick = (e, medicationId) => {
    e.preventDefault();
    e.stopPropagation();
    // Перенаправление на страницу деталей лекарства
    window.location.href = `/medication/${medicationId}`;
  };

  const categoryLabels = {
    antibiotic: 'Антибиотики',
    painkiller: 'Обезболивающие',
    vitamin: 'Витамины',
    antiviral: 'Противовирусные',
    antihistamine: 'Антигистаминные',
    other: 'Прочее'
  };

  return (
    <div className="catalog">
      <h1 className="catalog-title">Каталог лекарств</h1>

      <div className="catalog-filters">
        <div className="filter-group">
          <label htmlFor="search">Поиск:</label>
          <input
            id="search"
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Введите название..."
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="category">Категория:</label>
          <select
            id="category"
            value={category}
            onChange={handleCategoryChange}
            className="filter-select"
          >
            <option value="">Все категории</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sortBy">Сортировать по:</label>
          <select
            id="sortBy"
            value={sortBy}
            onChange={handleSortChange}
            className="filter-select"
          >
            <option value="name">Названию</option>
            <option value="price">Цене</option>
            <option value="createdAt">Дате добавления</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sortOrder">Порядок:</label>
          <select
            id="sortOrder"
            value={sortOrder}
            onChange={handleSortOrderChange}
            className="filter-select"
          >
            <option value="asc">По возрастанию</option>
            <option value="desc">По убыванию</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : medications.length === 0 ? (
        <div className="no-results">Лекарства не найдены</div>
      ) : (
        <>
          <div className="medications-grid">
            {medications.map((medication) => (
              <Link
                key={medication._id}
                to={`/medication/${medication._id}`}
                className="medication-card"
              >
                <div className="medication-image">
                  {medication.imageUrl ? (
                    <img src={medication.imageUrl} alt={medication.name} />
                  ) : (
                    <div className="medication-placeholder">Нет фото</div>
                  )}
                </div>
                <div className="medication-info">
                  <h3 className="medication-name">{medication.name}</h3>
                  <p className="medication-category">
                    {categoryLabels[medication.category]}
                  </p>
                  <p className="medication-price">{medication.price} руб.</p>
                  {medication.prescriptionRequired && (
                    <span className="prescription-badge">По рецепту</span>
                  )}
                  {isAuthenticated && (
                    <button
                      onClick={(e) => handleBuyClick(e, medication._id)}
                      className="buy-button"
                    >
                      Купить
                    </button>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="pagination-button"
              >
                Назад
              </button>
              <span className="pagination-info">
                Страница {page} из {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="pagination-button"
              >
                Вперед
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Catalog;

