import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import styles from './Dashboard.module.css';

const DEMO_TRACKS = [
  {
    id: '1',
    title: 'Demo',
    artist: 'us',
    audioUrl: 'raw.mp3',
  }
];

function Dashboard() {
  const { user, logout } = useAuth();
  const { playTrack, currentTrack, isPlaying } = usePlayer();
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
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>👋 Добро пожаловать!</h2>
          <p className={styles.cardText}>
            Вы успешно авторизовались в системе SoundClowned. Здесь будет ваша личная панель управления музыкой, где вы сможете слушать треки, управлять плейлистами и взаимодействовать с сообществом.
          </p>
        </div>

        <div className={`${styles.card} ${styles.cardGreen}`}>
          <h2 className={styles.cardTitle}>📊 Статистика</h2>
          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <div className={styles.statNumber}>{DEMO_TRACKS.length}</div>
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
      </main>

      {/* Секция с треками для теста плеера */}
      <section className={styles.tracksSection}>
        <h2 className={styles.cardTitle}>🎧 Мои треки (Демо)</h2>
        <div className={styles.tracksList}>
          {DEMO_TRACKS.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const isTrackPlaying = isCurrent && isPlaying;

            return (
              <div
                key={track.id}
                className={`${styles.trackCard} ${isCurrent ? styles.trackCardActive : ''}`}
              >
                <div className={styles.trackLeft}>
                  <button
                    className={styles.trackPlayBtn}
                    onClick={() => playTrack(track, DEMO_TRACKS)}
                  >
                    {isTrackPlaying ? '❚❚' : '▶'}
                  </button>
                  <div>
                    <div className={styles.trackTitle}>{track.title}</div>
                    <div className={styles.trackArtist}>{track.artist}</div>
                  </div>
                </div>
                {isTrackPlaying && <span className={styles.playingBadge}>Играет сейчас</span>}
              </div>
            );
          })}
        </div>
      </section>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} SoundClowned. Все права защищены.</p>
      </footer>
    </div>
  );
}

export default Dashboard;
