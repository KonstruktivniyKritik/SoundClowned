import React, { useState, useEffect } from 'react';
import { tracksApi } from '@/api/tracks';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { Link } from 'react-router-dom';
import styles from './FeedPage.module.css';

export default function FeedPage() {
  const { user } = useAuth();
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const [tracks, setTracks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAllTracks = async () => {
      try {
        const data = await tracksApi.getAll();
        setTracks(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllTracks();
  }, []);

  // Фильтруем треки по названию или автору
  const filteredTracks = tracks.filter((track) => {
    const q = searchQuery.toLowerCase();
    return (
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q)
    );
  });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>🔥 Свежие треки сообщества</h1>
          <p className={styles.subtitle}>
            Слушайте музыку, загруженную артистами SoundClowned
          </p>
        </div>

        <input
          type="text"
          placeholder="🔍 Поиск по треку или артисту..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {isLoading ? (
        <p className={styles.statusText}>Загрузка ленты...</p>
      ) : filteredTracks.length === 0 ? (
        <p className={styles.statusText}>
          {searchQuery ? 'По вашему запросу ничего не найдено' : 'В ленте пока нет треков'}
        </p>
      ) : (
        <div className={styles.list}>
          {filteredTracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const isTrackPlaying = isCurrent && isPlaying;
            const isMyTrack = user?.id && track.ownerId === user.id;

            return (
              <div
                key={track.id}
                className={`${styles.card} ${isCurrent ? styles.cardActive : ''}`}
              >
                <div className={styles.left}>
                  <button
                    className={styles.playBtn}
                    onClick={() => playTrack(track, filteredTracks)}
                  >
                    {isTrackPlaying ? '❚❚' : '▶'}
                  </button>
                  <div>
                    <div className={styles.trackTitle}>{track.title}</div>
                    <div className={styles.trackMeta}>
                      🎤{' '}
                      <Link to={`/artist/${track.ownerId}`} className={styles.artistLink}>
                        {track.artist}
                      </Link>{' '}
                      • {new Date(track.createdAt).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                </div>

                <div className={styles.badges}>
                  {isTrackPlaying && (
                    <span className={styles.playingBadge}>Играет сейчас</span>
                  )}
                  {isMyTrack && <span className={styles.ownerBadge}>Ваш трек</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}