import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import styles from './Dashboard.module.css';

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>🎵 Dashboard</h1>
          <p className={styles.subtitle}>Личный кабинет пользователя</p>
        </div>
        <div className={styles.userControls}>
          <span className={styles.username}>👤 {user?.username}</span>
          <button className="logout-btn" onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </header>

      <main className={styles.grid}>
        {/* Welcome Card */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>👋 Добро пожаловать!</h2>
          <p className={styles.cardText}>
            Вы успешно авторизовались в системе SoundClowned. Здесь будет ваша личная панель управления музыкой, где вы сможете слушать треки, управлять плейлистами и взаимодействовать с сообществом.
          </p>
        </div>

        {/* Stats Card */}
        <div className={`${styles.card} ${styles.cardGreen}`}>
          <h2 className={styles.cardTitle}>📊 Статистика</h2>
          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <div className={styles.statNumber}>0</div>
              <div className={styles.statLabel}>Треки</div>
            </div>
            <div className={styles.statItem}>
              <div className={`${styles.statNumber} ${styles.statNumberGreen}`}>0</div>
              <div className={styles.statLabel}>Плейлисты</div>
            </div>
            <div className={styles.statItem}>
              <div className={`${styles.statNumber} ${styles.statNumberOrange}`}>0</div>
              <div className={styles.statLabel}>Часов прослушивания</div>
            </div>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className={`${styles.card} ${styles.cardOrange}`}>
          <h2 className={styles.cardTitle}>⚡ Быстрые действия</h2>
          <div className={styles.actionsList}>
            <button className={`${styles.actionBtn} ${styles.actionBlue}`}>
              🎵 Добавить трек в плейлист
            </button>
            <button className={`${styles.actionBtn} ${styles.actionGreen}`}>
              📁 Создать новый плейлист
            </button>
            <button className={`${styles.actionBtn} ${styles.actionOrange}`}>
              🎧 Настроить аудиоустройства
            </button>
          </div>
        </div>

        {/* Info Card */}
        <div className={`${styles.card} ${styles.cardPurple}`}>
          <h2 className={styles.cardTitle}>ℹ️ Информация</h2>
          <div className={styles.infoList}>
            <p><strong>Email:</strong> {user?.email || user?.username}</p>
            <p><strong>ID пользователя:</strong> {user?.id || 'N/A'}</p>
            <p><strong>Роль:</strong> {user?.role || 'User'}</p>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} SoundClowned. Все права защищены.</p>
      </footer>
    </div>
  );
}

export default Dashboard;
