import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { roundsApi } from '../api/rounds';
import { Round, RoundStatus, UserRole } from '../types';
import { formatTime } from '../utils/date';
import { useAuth } from '../hooks/useAuth';
import { useCountdown } from '../hooks/useCountdown';

export function RoundPage() {
  const { id } = useParams<{ id: string }>();
  const [round, setRound] = useState<Round | null>(null);
  const [loading, setLoading] = useState(true);
  const [tapping, setTapping] = useState(false);
  const [myScore, setMyScore] = useState(0);
  const { user } = useAuth();

  const currentStatus = round ? getCurrentStatus(round) : null;
  
  const targetDate = 
    currentStatus === RoundStatus.COOLDOWN ? round?.startDate :
    currentStatus === RoundStatus.ACTIVE ? round?.endDate :
    null;

  const timeLeft = useCountdown(targetDate || null);

  function getCurrentStatus(r: Round): RoundStatus {
    const now = Date.now();
    const cooldownStart = new Date(r.cooldownStart).getTime();
    const startDate = new Date(r.startDate).getTime();
    const endDate = new Date(r.endDate).getTime();

    if (now < cooldownStart) {
      return RoundStatus.COOLDOWN;
    }
    if (now >= startDate && now < endDate) {
      return RoundStatus.ACTIVE;
    }
    return RoundStatus.FINISHED;
  }

  const loadRound = useCallback(async () => {
    if (!id) return;
    
    try {
      const data = await roundsApi.getRound(id);
      setRound(data);
      setMyScore(data.myScore || 0);
    } catch (error) {
      console.error('Failed to load round:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRound();
  }, [loadRound]);

  useEffect(() => {
    if (!round) return;

    const interval = setInterval(() => {
      const newStatus = getCurrentStatus(round);
      if (newStatus !== currentStatus) {
        loadRound();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [round, currentStatus, loadRound]);

  const handleTap = async () => {
    if (!id || tapping || currentStatus !== RoundStatus.ACTIVE) return;

    setTapping(true);
    try {
      const response = await roundsApi.tap(id);
      // Сразу обновляем счет на экране
      setMyScore(response.myScore);
    } catch (error) {
      console.error('Tap failed:', error);
      if (error instanceof Error) {
        alert(error.message);
      }
    } finally {
      setTapping(false);
    }
  };

  const getStatusText = (): string => {
    switch (currentStatus) {
      case RoundStatus.COOLDOWN:
        return 'Cooldown';
      case RoundStatus.ACTIVE:
        return 'Раунд активен!';
      case RoundStatus.FINISHED:
        return 'Раунд завершен';
      default:
        return '';
    }
  };

  const getTimerText = (): string => {
    switch (currentStatus) {
      case RoundStatus.COOLDOWN:
        return `До начала раунда ${formatTime(timeLeft)}`;
      case RoundStatus.ACTIVE:
        return `До конца осталось: ${formatTime(timeLeft)}`;
      default:
        return '';
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!round) {
    return (
      <div className="container">
        <div className="card center">
          <h2>Раунд не найден</h2>
          <Link to="/rounds" className="link">
            Вернуться к списку раундов
          </Link>
        </div>
      </div>
    );
  }

  // Админ не может тапать, только смотреть статистику
  const isAdmin = user?.role === UserRole.ADMIN;
  const canTap = currentStatus === RoundStatus.ACTIVE && !tapping && !isAdmin;

  return (
    <div className="container">
      <div className="header">
        <Link to="/rounds" className="link" style={{ color: 'white' }}>
          Раунды
        </Link>
        <span>{user?.username}</span>
      </div>

      <div className="card">
        <div className="goose-container">
          <pre
            className={`goose ${!canTap ? 'disabled' : ''}`}
            onClick={handleTap}
            role="button"
            tabIndex={canTap ? 0 : -1}
            onKeyPress={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleTap();
              }
            }}
          >{`    ░░░░░░░░░░░░░░░
  ░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░
░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░
░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░
░░░░▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░
░░▒▒░░░░▓▓▓▓▓▓▓▓▓▓░░░░▒▒░░
░░▒▒▒▒▒▒░░░░░░░░░░▒▒▒▒▒▒░░
░░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒░░
  ░░▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒░░
    ░░░░░░░░░░░░░░░░░░`}</pre>

          <div className="round-info">
            <h2>{getStatusText()}</h2>
            {(currentStatus === RoundStatus.COOLDOWN || currentStatus === RoundStatus.ACTIVE) && (
              <div className="timer">{getTimerText()}</div>
            )}
            {!isAdmin && (currentStatus === RoundStatus.ACTIVE || currentStatus === RoundStatus.FINISHED) && (
              <div className="score">Мои очки - {myScore}</div>
            )}
          </div>
        </div>

        {(currentStatus === RoundStatus.ACTIVE || currentStatus === RoundStatus.FINISHED) && round.topPlayers && round.topPlayers.length > 0 && (
          <div className="round-stats">
            <h3 style={{ marginBottom: '16px', color: '#1f2937' }}>
              {currentStatus === RoundStatus.FINISHED ? 'Результаты' : 'Текущие лидеры'}
            </h3>
            <div className="stat-row">
              <span className="stat-label">Всего очков в раунде</span>
              <span className="stat-value">{round.totalScore}</span>
            </div>
            <div className="round-separator" style={{ margin: '12px 0' }} />
            {round.topPlayers.slice(0, 5).map((player, idx) => (
              <div key={idx} className="stat-row">
                <span className="stat-label">
                  {idx === 0 && currentStatus === RoundStatus.FINISHED ? '🏆 ' : `${idx + 1}. `}
                  {player.username}
                </span>
                <span className="stat-value">{player.score}</span>
              </div>
            ))}
            {!isAdmin && (
              <>
                <div className="round-separator" style={{ margin: '12px 0' }} />
                <div className="stat-row" style={{ background: '#f3f4f6', padding: '12px', borderRadius: '8px' }}>
                  <span className="stat-label" style={{ fontWeight: 'bold' }}>Мои очки</span>
                  <span className="stat-value" style={{ fontWeight: 'bold', color: '#667eea' }}>{myScore}</span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

