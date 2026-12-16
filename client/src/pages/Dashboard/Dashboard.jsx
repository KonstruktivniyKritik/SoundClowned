import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { tracksApi } from '@/api/tracks';
import styles from './Dashboard.module.css';

function Dashboard() {
  const { user, logout } = useAuth();
  const { playTrack, currentTrack, isPlaying, stopPlayer } = usePlayer();
  const navigate = useNavigate();

  const [tracks, setTracks] = useState([]);
  const [isLoadingTracks, setIsLoadingTracks] = useState(true);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  // Загружаем треки пользователя из MongoDB при открытии кабинета
  useEffect(() => {
    const fetchMyTracks = async () => {
      try {
        const data = await tracksApi.getMyTracks();
        setTracks(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoadingTracks(false);
      }
    };

    fetchMyTracks();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Пожалуйста, выберите аудиофайл (.mp3 или .wav)');
      return;
    }

    setError('');
    setIsUploading(true);

    try {
      const newTrack = await tracksApi.uploadTrack(title, file);
      // Добавляем новый трек в начало списка без перезагрузки страницы
      setTracks((prev) => [newTrack, ...prev]);
      setTitle('');
      setFile(null);
      e.target.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (trackId) => {
    if (!window.confirm('Удалить этот трек?')) return;

    try {
      await tracksApi.deleteTrack(trackId);

      // Если удалённый трек играл в плеере прямо сейчас — останавливаем его
      if (currentTrack?.id === trackId) {
        stopPlayer();
      }

      // Убираем трек из списка на экране без перезагрузки страницы
      setTracks((prev) => prev.filter((t) => t.id !== trackId));
    } catch (err) {
      setError(err.message);
    }
  };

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
            Вы успешно авторизовались в системе SoundClowned. Загружайте свои треки — они сохранятся в S3 (MinIO), а их метаданные привяжутся к вашему аккаунту в MongoDB.
          </p>
        </div>

        <div className={`${styles.card} ${styles.cardGreen}`}>
          <h2 className={styles.cardTitle}>📊 Статистика</h2>
          <div className={styles.statsRow}>
            <div className={styles.statItem}>
              <div className={styles.statNumber}>{tracks.length}</div>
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

      <section className={styles.tracksSection}>
        <h2 className={styles.cardTitle}>🎧 Мои треки</h2>

        {/* Форма загрузки нового трека */}
        <form onSubmit={handleUpload} className={styles.uploadForm}>
          <input
            type="text"
            placeholder="Название трека (необязательно)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={styles.uploadInput}
          />
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setFile(e.target.files[0])}
            className={styles.fileInput}
            required
          />
          <button type="submit" className={styles.uploadBtn} disabled={isUploading}>
            {isUploading ? 'Загрузка в S3...' : '⬆ Загрузить трек'}
          </button>
        </form>

        {error && <p className={styles.errorMsg}>{error}</p>}

        {isLoadingTracks ? (
          <p className={styles.emptyText}>Загрузка треков...</p>
        ) : tracks.length === 0 ? (
          <p className={styles.emptyText}>У вас пока нет загруженных треков. Загрузите первый!</p>
        ) : (
          <div className={styles.tracksList}>
            {tracks.map((track) => {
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
                      onClick={() => playTrack(track, tracks)}
                    >
                      {isTrackPlaying ? '❚❚' : '▶'}
                    </button>
                    <div>
                      <div className={styles.trackTitle}>{track.title}</div>
                      <div className={styles.trackArtist}>{track.artist}</div>
                    </div>
                  </div>

                  {/* Вот здесь кнопка удаления рендерится для каждого конкретного трека */}
                  <div className={styles.trackRight}>
                    {isTrackPlaying && <span className={styles.playingBadge}>Играет сейчас</span>}
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(track.id)}
                      title="Удалить трек"
                    >
                      🗑 Удалить
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} SoundClowned. Все права защищены.</p>
      </footer>
    </div>
  );
}

export default Dashboard;
