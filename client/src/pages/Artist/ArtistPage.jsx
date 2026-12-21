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
  const [success, setSuccess] = useState('');

  // Состояния формы редактирования
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadArtistPage = async () => {
      setIsLoading(true);
      setError('');
      setSuccess('');
      setIsEditing(false);

      try {
        const [profileData, tracksData] = await Promise.all([
          profilesApi.getByUserId(userId),
          tracksApi.getByUserId(userId),
        ]);

        setProfile(profileData);
        setTracks(tracksData || []);

        setDisplayName(profileData?.displayName || '');
        setCity(profileData?.city || '');
        setBio(profileData?.bio || '');
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadArtistPage();
  }, [userId]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await profilesApi.updateMyProfile(displayName, bio, city);
      setProfile(updated);
      setSuccess('Профиль успешно обновлён!');
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await profilesApi.uploadAvatar(file);
      setProfile(updated);
      setSuccess('Аватарка обновлена!');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
      e.target.value = '';
    }
  };

  const handleDeleteAvatar = async () => {
    if (!window.confirm('Удалить текущую фотографию профиля?')) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await profilesApi.deleteAvatar();
      setProfile(updated);
      setSuccess('Аватарка удалена.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Приоритет имени: 1) Из ProfileService -> 2) Из треков -> 3) Заглушка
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

      {/* Шапка профиля */}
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

        {isOwner && (
          <button
            className={styles.editToggleBtn}
            onClick={() => setIsEditing((prev) => !prev)}
          >
            {isEditing ? '✖ Закрыть настройки' : '✏️ Редактировать профиль'}
          </button>
        )}
      </header>

      {error && <p className={styles.error}>{error}</p>}
      {success && <p className={styles.successMsg}>{success}</p>}

      {/* Форма редактирования (видна только владельцу профиля) */}
      {isOwner && isEditing && (
        <section className={styles.editPanel}>
          <h2 className={styles.editTitle}>Настройки профиля артиста</h2>

          <div className={styles.avatarControls}>
            <label className={styles.avatarLabel}>
              📷 {isSaving ? 'Загрузка...' : 'Загрузить новую аватарку'}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className={styles.hiddenInput}
                disabled={isSaving}
              />
            </label>

            {profile?.avatarUrl && (
              <button
                type="button"
                onClick={handleDeleteAvatar}
                className={styles.removeAvatarBtn}
                disabled={isSaving}
              >
                🗑 Удалить фото
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className={styles.formGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Имя артиста / Псевдоним</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Например: Артем Спирюков"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Город</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Например: Стерлитамак"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>О себе (Био)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Расскажите о своей музыке, оборудовании и жанрах..."
                className={styles.textarea}
              />
            </div>

            <button type="submit" className={styles.saveBtn} disabled={isSaving}>
              {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
            </button>
          </form>
        </section>
      )}

      {/* Список треков */}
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
