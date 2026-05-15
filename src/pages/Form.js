import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft, FaSave, FaTimes, FaExclamationTriangle, FaCheckCircle, FaClock } from 'react-icons/fa';
import './Form.css';

const Form = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium',
    status: 'open',
    date: ''
  });

  useEffect(() => {
    if (id) {
      const fetchIncident = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/incidents/${id}`);
          setFormData(response.data);
        } catch (error) {
          console.error('Ошибка загрузки:', error);
        } finally {
          setFetchLoading(false);
        }
      };
      fetchIncident();
    } else {
      setFetchLoading(false);
    }
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Название инцидента обязательно';
    } else if (formData.title.length < 3) {
      newErrors.title = 'Название должно содержать минимум 3 символа';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Описание обязательно';
    } else if (formData.description.length < 10) {
      newErrors.description = 'Описание должно содержать минимум 10 символов';
    }

    if (!formData.date) {
      newErrors.date = 'Дата обязательна';
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (formData.date > today) {
        newErrors.date = 'Дата не может быть в будущем';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (id) {
        await axios.put(`http://localhost:5000/incidents/${id}`, formData);
      } else {
        await axios.post('http://localhost:5000/incidents', formData);
      }
      navigate('/');
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      alert('Ошибка при сохранении');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity) => {
    switch(severity) {
      case 'critical': return <FaExclamationTriangle style={{ color: '#f97316' }} />;
      case 'high': return <FaExclamationTriangle style={{ color: '#f97316' }} />;
      case 'medium': return <FaClock style={{ color: '#facc15' }} />;
      default: return <FaCheckCircle style={{ color: '#2dd4bf' }} />;
    }
  };

  if (fetchLoading) {
    return (
      <div className="form-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <div className="form-wrapper">
        <div className="form-header">
          <Link to="/" className="form-back-link">
            <FaArrowLeft /> Назад
          </Link>
          <h1>{id ? '✏️ Редактирование инцидента' : '➕ Новый инцидент'}</h1>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit}>
            {/* Название */}
            <div className="form-field">
              <label className="form-label">
                Название инцидента <span className="required">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Например: Несанкционированный доступ к ЭМК"
                className={`form-input ${errors.title ? 'error' : ''}`}
              />
              {errors.title && <div className="form-error">{errors.title}</div>}
            </div>

            {/* Описание */}
            <div className="form-field">
              <label className="form-label">
                Описание <span className="required">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                placeholder="Подробное описание инцидента..."
                className={`form-textarea ${errors.description ? 'error' : ''}`}
              />
              {errors.description && <div className="form-error">{errors.description}</div>}
            </div>

            {/* Три поля в ряд */}
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Критичность</label>
                <div className="form-select-wrapper">
                  {getSeverityIcon(formData.severity)}
                  <select
                    name="severity"
                    value={formData.severity}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="low">🟢 Низкая</option>
                    <option value="medium">🟡 Средняя</option>
                    <option value="high">🟠 Высокая</option>
                    <option value="critical">🔴 Критическая</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label">Статус</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="open">🟢 Открыт</option>
                  <option value="investigating">🔍 Расследование</option>
                  <option value="closed">🔒 Закрыт</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">
                  Дата <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className={`form-input ${errors.date ? 'error' : ''}`}
                />
                {errors.date && <div className="form-error">{errors.date}</div>}
              </div>
            </div>

            {/* Кнопки */}
            <div className="form-actions">
              <Link to="/" className="form-cancel-btn">
                <FaTimes /> Отмена
              </Link>
              <button type="submit" className="form-submit-btn" disabled={loading}>
                <FaSave /> {loading ? 'Сохранение...' : (id ? 'Обновить' : 'Создать')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Form;
