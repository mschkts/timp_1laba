import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaShieldAlt, FaTrash, FaEye, FaPlus, FaExclamationTriangle, FaCheckCircle, FaClock, FaTimes, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user, logout } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [filteredIncidents, setFilteredIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, critical: 0, open: 0 });
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    severity: 'medium',
    status: 'open',
    date: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const fetchIncidents = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://localhost:5000/incidents');
      setIncidents(response.data);
      
      const critical = response.data.filter(i => i.severity === 'critical').length;
      const open = response.data.filter(i => i.status === 'open').length;
      setStats({
        total: response.data.length,
        critical: critical,
        open: open
      });
      
      applyFilter(activeFilter, response.data);
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      setError('❌ Не удалось загрузить инциденты. Проверьте, запущен ли сервер (json-server на порту 5000)');
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (filter, data = incidents) => {
    setActiveFilter(filter);
    let filtered = [...data];
    
    switch(filter) {
      case 'critical':
        filtered = data.filter(i => i.severity === 'critical');
        break;
      case 'open':
        filtered = data.filter(i => i.status === 'open');
        break;
      default:
        filtered = [...data];
    }
    setFilteredIncidents(filtered);
  };

  const deleteIncident = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот инцидент?')) {
      try {
        await axios.delete(`http://localhost:5000/incidents/${id}`);
        fetchIncidents();
      } catch (error) {
        console.error('Ошибка удаления:', error);
        setError('❌ Ошибка при удалении инцидента');
      }
    }
  };

  const openModal = () => {
    setFormData({
      title: '',
      description: '',
      severity: 'medium',
      status: 'open',
      date: new Date().toISOString().split('T')[0]
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({
      title: '',
      description: '',
      severity: 'medium',
      status: 'open',
      date: ''
    });
    setFormErrors({});
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (formErrors[e.target.name]) {
      setFormErrors({
        ...formErrors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = 'Название обязательно';
    else if (formData.title.length < 3) errors.title = 'Название >= 3 символов';
    
    if (!formData.description.trim()) errors.description = 'Описание обязательно';
    else if (formData.description.length < 10) errors.description = 'Описание >= 10 символов';
    
    if (!formData.date) errors.date = 'Дата обязательна';
    else {
      const today = new Date().toISOString().split('T')[0];
      if (formData.date > today) errors.date = 'Дата не может быть в будущем';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setModalLoading(true);
    setError(null);
    try {
      await axios.post('http://localhost:5000/incidents', formData);
      fetchIncidents();
      closeModal();
    } catch (error) {
      console.error('Ошибка:', error);
      if (error.response) {
        if (error.response.status === 400) {
          setError('❌ Ошибка 400: Неверные данные. Проверьте поля формы');
        } else if (error.response.status === 404) {
          setError('❌ Ошибка 404: Сервер не найден. Запустите json-server');
        } else if (error.response.status === 500) {
          setError('❌ Ошибка 500: Внутренняя ошибка сервера');
        } else {
          setError(`❌ Ошибка ${error.response.status}: ${error.response.statusText}`);
        }
      } else {
        setError('❌ Ошибка соединения. Проверьте, запущен ли сервер');
      }
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const getSeverityInfo = (severity) => {
    switch(severity) {
      case 'critical': return { label: 'Критический', color: '#f97316', icon: <FaExclamationTriangle /> };
      case 'high': return { label: 'Высокий', color: '#f97316', icon: <FaExclamationTriangle /> };
      case 'medium': return { label: 'Средний', color: '#facc15', icon: <FaClock /> };
      default: return { label: 'Низкий', color: '#2dd4bf', icon: <FaCheckCircle /> };
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p style={{ color: '#94a3b8' }}>Загрузка инцидентов безопасности...</p>
      </div>
    );
  }

  const displayIncidents = filteredIncidents.length > 0 || activeFilter !== 'all' ? filteredIncidents : incidents;

  return (
    <div className="home-container">
      {/* Шапка с пользователем и кнопкой выхода */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'flex-end', 
        alignItems: 'center', 
        gap: '20px', 
        padding: '15px 30px',
        backgroundColor: 'rgba(30, 41, 59, 0.5)',
        borderBottom: '1px solid rgba(45, 212, 191, 0.1)'
      }}>
        <span style={{ color: '#2dd4bf' }}>
          👤 {user?.name || user?.email?.split('@')[0]}
        </span>
        <button 
          onClick={logout} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: '#f97316', 
            cursor: 'pointer', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            fontSize: '14px'
          }}
        >
          <FaSignOutAlt /> Выйти
        </button>
      </div>

      <div className="hero-section">
        <div className="hero-content">
          <FaShieldAlt className="hero-icon" />
          <h1>Безопасность медицинских учреждений</h1>
          <p>Мониторинг и управление инцидентами информационной безопасности</p>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️</span> {error}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card" onClick={() => applyFilter('all')}>
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Всего инцидентов</div>
        </div>
        <div className="stat-card critical" onClick={() => applyFilter('critical')}>
          <div className="stat-number">{stats.critical}</div>
          <div className="stat-label">⚠️ Критичные</div>
        </div>
        <div className="stat-card open" onClick={() => applyFilter('open')}>
          <div className="stat-number">{stats.open}</div>
          <div className="stat-label">🟢 Требуют внимания</div>
        </div>
      </div>

      <div className="add-button-container">
        <button className="add-button" onClick={openModal}>
          <FaPlus /> Добавить инцидент
        </button>
      </div>

      {activeFilter !== 'all' && (
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <button 
            onClick={() => applyFilter('all')}
            style={{
              background: 'none',
              border: 'none',
              color: '#2dd4bf',
              cursor: 'pointer',
              fontSize: '14px',
              textDecoration: 'underline'
            }}
          >
            ← Показать все инциденты
          </button>
        </div>
      )}

      {displayIncidents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ color: '#64748b' }}>Нет инцидентов по выбранному фильтру</p>
        </div>
      ) : (
        <div className="incidents-grid">
          {displayIncidents.map((incident) => {
            const severity = getSeverityInfo(incident.severity);
            return (
              <div className="incident-card" key={incident.id}>
                <div className="card-header">
                  <div className="severity-badge" style={{ backgroundColor: severity.color }}>
                    {severity.icon} {severity.label}
                  </div>
                  <button className="delete-btn" onClick={() => deleteIncident(incident.id)}>
                    <FaTrash />
                  </button>
                </div>
                
                <h3>{incident.title}</h3>
                <p className="card-description">{incident.description}</p>
                
                <div className="card-footer">
                  <div className="card-meta">
                    <span className="status-badge">
                      {incident.status === 'open' ? '🟢 Открыт' : incident.status === 'investigating' ? '🔍 Расследование' : '🔒 Закрыт'}
                    </span>
                    <span className="date">📅 {incident.date}</span>
                  </div>
                  <Link to={`/detail/${incident.id}`} className="view-link">
                    <FaEye /> Подробнее
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Модальное окно */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Добавление инцидента</h2>
              <button className="modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Название инцидента *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Например: Утечка данных"
                  className={formErrors.title ? 'error' : ''}
                />
                {formErrors.title && <span className="error-text">{formErrors.title}</span>}
              </div>

              <div className="form-group">
                <label>Описание *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Подробное описание инцидента..."
                  className={formErrors.description ? 'error' : ''}
                />
                {formErrors.description && <span className="error-text">{formErrors.description}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Критичность</label>
                  <select name="severity" value={formData.severity} onChange={handleChange}>
                    <option value="low">🟢 Низкая</option>
                    <option value="medium">🟡 Средняя</option>
                    <option value="high">🟠 Высокая</option>
                    <option value="critical">🔴 Критическая</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Статус</label>
                  <select name="status" value={formData.status} onChange={handleChange}>
                    <option value="open">🟢 Открыт</option>
                    <option value="investigating">🔍 Расследование</option>
                    <option value="closed">🔒 Закрыт</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Дата *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className={formErrors.date ? 'error' : ''}
                  />
                  {formErrors.date && <span className="error-text">{formErrors.date}</span>}
                </div>
              </div>

              <div className="modal-buttons">
                <button type="button" className="cancel-btn" onClick={closeModal}>
                  Отмена
                </button>
                <button type="submit" className="submit-btn" disabled={modalLoading}>
                  {modalLoading ? 'Сохранение...' : '➕ Добавить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
