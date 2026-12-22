import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { tracksApi } from '@/api/tracks';
import { profilesApi } from '@/api/profiles';
import styles from './Dashboard.module.css';

function Dashboard() {
  const { user } = useAuth();
  const { playTrack, currentTrack, isPlaying, stopPlayer } = usePlayer();

  const [profile, setProfile] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Состояния загрузки трека
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Состояния формы редактирования профиля
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Уведомления
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user?.id) return;

    const loadDashboardData = async () => {
      setIsLoading(true);
      setError('');

      try {
        const [profileData, tracksData] = await Promise.all([
          profilesApi.getByUserId(user.id),
          tracksApi.getMyTracks(),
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

    loadDashboardData();
  }, [user?.id]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Пожалуйста, выберите аудиофайл (.mp3 или .wav)');
      return;
    }

    setError('');
    setSuccess('');
    setIsUploading(true);

    try {
      const newTrack = await tracksApi.uploadTrack(title, file);
      setTracks((prev) => [newTrack, ...prev]);
      setTitle('');
      setFile(null);
      e.target.reset();
      setSuccess('Трек успешно загружен!');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (trackId) => {
    if (!window.confirm('Удалить этот трек?')) return;

    setError('');
    setSuccess('');

    try {
      await tracksApi.deleteTrack(trackId);

      if (currentTrack?.id === trackId) {
        stopPlayer();
      }

      setTracks((prev) => prev.filter((t) => t.id !== trackId));
    } catch (err) {
      setError(err.message);
    }
  };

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
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await profilesApi.uploadAvatar(selectedFile);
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

  const artistName = profile?.displayName || user?.username || 'Артист SoundClowned';
  const avatarLetter = artistName.charAt(0).toUpperCase();
  return (
    <div className={styles.container}>
      {/* Шапка профиля артиста */}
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

        <button
          className={styles.editToggleBtn}
          onClick={() => setIsEditing((prev) => !prev)}
        >
          {isEditing ? '✖ Закрыть настройки' : '✏️ Редактировать профиль'}
        </button>
      </header>

      {error && <p className={styles.errorMsg}>{error}</p>}
      {success && <p className={styles.successMsg}>{success}</p>}

      {/* Форма редактирования профиля */}
      {isEditing && (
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

      {/* Секция управления треками */}
      <section className={styles.tracksSection}>
        <h2 className={styles.cardTitle}>🎧 Мои треки</h2>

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

        {isLoading ? (
          <p className={styles.emptyText}>Загрузка данных...</p>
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
                      <div className={styles.trackArtist}>{artistName}</div>
                    </div>
                  </div>

                  <div className={styles.trackRight}>
                    {isTrackPlaying && (
                      <span className={styles.playingBadge}>Играет сейчас</span>
                    )}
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
