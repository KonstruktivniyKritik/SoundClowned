import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tracksApi } from '@/api/tracks';
import { usePlayer } from '@/context/PlayerContext';
import styles from './ArtistPage.module.css';

export default function ArtistPage() {
  const { userId } = useParams(); // Достаём ID артиста из URL (/artist/...)
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadArtistData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await tracksApi.getByUserId(userId);
        setTracks(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadArtistData();
  }, [userId]);

  // Пока отдельного микросервиса профилей нет, берём имя артиста из его треков
  const artistName = tracks.length > 0 ? tracks[0].artist : 'Артист SoundClowned';
  const avatarLetter = artistName.charAt(0).toUpperCase();

  return (
    <div className={styles.container}>
      <Link to="/feed" className={styles.backLink}>
        ← Назад к ленте треков
      </Link>

      {/* Шапка профиля артиста (сюда позже добавим фото, город, описание и соцсети) */}
      <header className={styles.banner}>
        <div className={styles.avatarPlaceholder}>{avatarLetter}</div>
        <div>
          <h1 className={styles.artistName}>{artistName}</h1>
          <p className={styles.artistBio}>
            Независимый музыкант на SoundClowned. Описание профиля появится в следующих обновлениях.
          </p>
          <div className={styles.stats}>
            <span>
              Треков: <strong className={styles.statValue}>{tracks.length}</strong>
            </span>
            <span>
              Подписчиков: <strong className={styles.statValue}>0</strong>
            </span>
          </div>
        </div>
      </header>

      {error && <p className={styles.error}>{error}</p>}

      <h2 className={styles.sectionTitle}>Все треки исполнителя</h2>

      {isLoading ? (
        <p className={styles.statusText}>Загрузка профиля...</p>
      ) : tracks.length === 0 ? (
        <p className={styles.statusText}>У этого артиста пока нет опубликованных треков.</p>
      ) : (
        <div className={styles.list}>
          {tracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const isTrackPlaying = isCurrent && isPlaying;

            return (
              <div
                key={track.id}
                className={`${styles.card} ${isCurrent ? styles.cardActive : ''}`}
              >
                <div className={styles.left}>
                  <button
                    className={styles.playBtn}
                    onClick={() => playTrack(track, tracks)}
                  >
                    {isTrackPlaying ? '❚❚' : '▶'}
                  </button>
                  <div>
                    <div className={styles.trackTitle}>{track.title}</div>
                    <div className={styles.trackDate}>
                      Загружен {new Date(track.createdAt).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                </div>

                {isTrackPlaying && (
                  <span className={styles.playingBadge}>Играет сейчас</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
