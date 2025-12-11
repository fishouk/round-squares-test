import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { roundsApi } from '../api/rounds';
import { authApi } from '../api/auth';
import { Round, UserRole } from '../types';
import { formatDate } from '../utils/date';
import { useAuth } from '../hooks/useAuth';

export function RoundsPage() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const loadRounds = async () => {
    try {
      const data = await roundsApi.getRounds();
      setRounds(data);
    } catch (error) {
      console.error('Failed to load rounds:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRounds();
  }, []);

  const handleCreateRound = async () => {
    setCreating(true);
    try {
      await roundsApi.createRound();
      // Обновляем список раундов
      await loadRounds();
      setCreating(false);
    } catch (error) {
      console.error('Failed to create round:', error);
      alert('Ошибка при создании раунда');
      setCreating(false);
    }
  };

  const handleLogout = () => {
    authApi.logout();
    logout();
    navigate('/login');
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'COOLDOWN':
        return 'Cooldown';
      case 'ACTIVE':
        return 'Активен';
      case 'FINISHED':
        return 'Завершен';
      default:
        return status;
    }
  };

  const getStatusClass = (status: string): string => {
    switch (status) {
      case 'COOLDOWN':
        return 'status-cooldown';
      case 'ACTIVE':
        return 'status-active';
      case 'FINISHED':
        return 'status-finished';
      default:
        return '';
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Список РАУНДОВ</h1>
        <div className="header-user">
          <span>{user?.username}</span>
          <button className="secondary" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </div>

      <div className="card">
        {user?.role === UserRole.ADMIN && (
          <div style={{ marginBottom: '24px' }}>
            <button
              className="primary"
              onClick={handleCreateRound}
              disabled={creating}
            >
              {creating ? 'Создание...' : 'Создать раунд'}
            </button>
          </div>
        )}

        {rounds.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#6b7280' }}>
            Нет активных раундов
          </p>
        ) : (
          rounds.map((round) => (
            <Link
              key={round.id}
              to={`/rounds/${round.id}`}
              className="round-item"
            >
              <div className="round-id">Round ID: {round.id}</div>
              <div className="round-dates">
                Start: {formatDate(round.startDate)}
                <br />
                End: {formatDate(round.endDate)}
              </div>
              <div className="round-separator" />
              <div className={`round-status ${getStatusClass(round.status)}`}>
                Статус: {getStatusText(round.status)}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

