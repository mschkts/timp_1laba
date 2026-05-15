import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft, FaEdit, FaTrash, FaExclamationTriangle, FaCheckCircle, FaClock } from 'react-icons/fa';
import './Detail.css';

const Detail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIncident = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`http://localhost:5000/incidents/${id}`);
        setIncident(response.data);
      } catch (error) {
        console.error('Ошибка:', error);
        if (error.response && error.response.status === 404) {
          setError('❌ Инцидент не найден. Возможно, он был удалён');
        } else {
          setError('❌ Не удалось загрузить данные инцидента. Проверьте, запущен ли сервер');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchIncident();
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Удалить этот инцидент?')) {
      try {
        await axios.delete(`http://localhost:5000/incidents/${id}`);
        navigate('/');
      } catch (error) {
        console.error('Ошибка удаления:', error);
        setError('❌ Ошибка при удалении инцидента');
      }
    }
  };

  const getSeverityInfo = (severity) => {
    switch(severity) {
      case 'critical': return { label: 'Критический', color: '#f97316', icon: <FaExclamationTriangle /> };
      case 'high': return { label: 'Высокий', color: '#f97316', icon: <FaExclamationTriangle /> };
      case 'medium': return { label: 'Средний', color: '#facc15', icon: <FaClock /> };
      default: return { label: 'Низкий', color: '#2dd4bf', icon: <FaCheckCircle /> };
    }
  };

  if (loading) return (
    <div className="detail-container">
      <div className="container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    </div>
  );

  if (error) {
    return (
      <div className="detail-container">
        <div className="container">
          <div className="error-message" style={{ marginTop: '40px' }}>
            <span>⚠️</span> {error}
          </div>
          <Link to="/" className="back-link" style={{ marginTop: '20px', display: 'inline-block' }}>
            ← Вернуться на главную
          </Link>
        </div>
      </div>
    );
  }

  if (!incident) return (
    <div className="detail-container">
      <div className="container">
        <h2>Инцидент не найден</h2>
        <Link to="/">На главную</Link>
      </div>
    </div>
  );

  const severity = getSeverityInfo(incident.severity);

  return (
    <div className="detail-container">
      <div className="container">
        <Link to="/" className="back-link">
          <FaArrowLeft /> Назад к списку
        </Link>

        <div className="detail-card">
          <div className="detail-header">
            <h1>{incident.title}</h1>
            <div className="severity-badge large" style={{ backgroundColor: severity.color }}>
              {severity.icon} {severity.label}
            </div>
          </div>

          <div className="detail-info">
            <div className="info-row">
              <span className="info-label">📝 Описание:</span>
              <p>{incident.description}</p>
            </div>
            <div className="info-row">
              <span className="info-label">📌 Статус:</span>
              <span className="status-value">
                {incident.status === 'open' ? '🟢 Открыт' : incident.status === 'investigating' ? '🔍 Расследование' : '🔒 Закрыт'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">📅 Дата:</span>
              <span>{incident.date}</span>
            </div>
          </div>

          <div className="detail-actions">
            <Link to={`/edit/${incident.id}`} className="edit-btn">
              <FaEdit /> Редактировать
            </Link>
            <button onClick={handleDelete} className="delete-btn-detail">
              <FaTrash /> Удалить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Detail;
