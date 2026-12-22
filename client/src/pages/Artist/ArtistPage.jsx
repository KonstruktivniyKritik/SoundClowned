import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tracksApi } from '@/api/tracks';
import { profilesApi } from '@/api/profiles';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import styles from './ArtistPage.module.css';

export default function ArtistPage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const isOwner = Boolean(user?.id && user.id === userId);

  const [profile, setProfile] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadArtistPage = async () => {
      setIsLoading(true);
      setError('');

      try {
        const [profileData, tracksData] = await Promise.all([
          profilesApi.getByUserId(userId),
          tracksApi.getByUserId(userId),
        ]);

        setProfile(profileData);
        setTracks(tracksData || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadArtistPage();
  }, [userId]);

  const artistName =
    profile?.displayName ||
    (tracks.length > 0 ? tracks[0].artist : null) ||
    (isOwner ? user.username : 'Артист SoundClowned');

  const avatarLetter = artistName.charAt(0).toUpperCase();

  return (
    <div className={styles.container}>
      <Link to="/feed" className={styles.backLink}>
        ← Назад к ленте треков
      </Link>

      <header className={styles.banner}>
        <div className={styles.bannerLeft}>
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={artistName}
              className={styles.avatarImg}
            />
          ) : (
            <div className={styles.avatarPlaceholder}>{avatarLetter}</div>
          )}

          <div>
            <h1 className={styles.artistName}>{artistName}</h1>
            {profile?.city && <div className={styles.artistCity}>📍 {profile.city}</div>}
            <p className={styles.artistBio}>
              {profile?.bio || 'Независимый музыкант на SoundClowned.'}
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
