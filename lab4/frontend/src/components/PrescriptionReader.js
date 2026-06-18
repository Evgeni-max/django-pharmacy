import React, { useState } from 'react';
import axios from 'axios';
import './PrescriptionReader.css';

// Функциональный компонент с useState для сканирования и анализа рецептов
const PrescriptionReader = ({ onRecommendation }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      
      // Создание preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Пожалуйста, выберите файл');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      // Отправка изображения на backend для анализа через POE API
      const formData = new FormData();
      formData.append('image', file);

      const response = await axios.post('/api/ai/analyze-prescription', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        const analysis = response.data.data;
        setAnalysisResult(analysis);
        
        if (onRecommendation) {
          onRecommendation(analysis);
        }
      } else {
        setError(response.data.message || 'Ошибка при анализе рецепта');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          'Ошибка при анализе рецепта. Проверьте подключение к POE API.';
      setError(errorMessage);
      console.error('Ошибка анализа:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setPreview(null);
    setAnalysisResult(null);
    setError(null);
  };

  return (
    <div className="prescription-reader">
      <h3 className="prescription-reader-title">Сканирование рецепта</h3>
      
      <div className="prescription-reader-content">
        <div className="file-upload-area">
          <input
            type="file"
            id="prescription-file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input"
          />
          <label htmlFor="prescription-file" className="file-label">
            {file ? 'Файл выбран' : 'Выберите изображение рецепта'}
          </label>
          
          {preview && (
            <div className="preview-container">
              <img src={preview} alt="Preview" className="preview-image" />
            </div>
          )}
        </div>

        <div className="prescription-reader-actions">
          <button
            onClick={handleAnalyze}
            disabled={!file || analyzing}
            className="analyze-button"
          >
            {analyzing ? 'Анализ...' : 'Проанализировать'}
          </button>
          
          {file && (
            <button
              onClick={handleClear}
              disabled={analyzing}
              className="clear-button"
            >
              Очистить
            </button>
          )}
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {analysisResult && (
          <div className="analysis-result">
            <h4>Результаты анализа:</h4>
            <div className="analysis-details">
              <div className="analysis-item">
                <span className="analysis-label">Уверенность:</span>
                <span className="analysis-value">
                  {(analysisResult.confidence * 100).toFixed(0)}%
                </span>
              </div>
              <div className="analysis-item">
                <span className="analysis-label">Лекарства:</span>
                <span className="analysis-value">
                  {analysisResult.medications.join(', ')}
                </span>
              </div>
              <div className="analysis-item">
                <span className="analysis-label">Врач:</span>
                <span className="analysis-value">
                  {analysisResult.doctorName}
                </span>
              </div>
              <div className="analysis-item">
                <span className="analysis-label">Дата выписки:</span>
                <span className="analysis-value">
                  {new Date(analysisResult.issueDate).toLocaleDateString('ru-RU')}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrescriptionReader;

