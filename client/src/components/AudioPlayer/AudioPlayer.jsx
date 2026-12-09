import React from 'react';
import { usePlayer } from '@/context/PlayerContext';
import styles from './AudioPlayer.module.css';

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function AudioPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlay,
    playNext,
    playPrev,
    seek,
    changeVolume,
  } = usePlayer();

  if (!currentTrack) return null;

  return (
    <div className={styles.playerBar}>
      <div className={styles.controls}>
        <button className={styles.navBtn} onClick={playPrev} aria-label="Предыдущий трек">
          ⏮
        </button>
        <button
          className={styles.playBtn}
          onClick={togglePlay}
          aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>
        <button className={styles.navBtn} onClick={playNext} aria-label="Следующий трек">
          ⏭
        </button>
      </div>

      <div className={styles.progressSection}>
        <span className={styles.time}>{formatTime(currentTime)}</span>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(e) => seek(Number(e.target.value))}
          className={styles.slider}
        />
        <span className={styles.time}>{formatTime(duration)}</span>
      </div>

      <div className={styles.trackInfo}>
        {currentTrack.coverUrl ? (
          <img src={currentTrack.coverUrl} alt={currentTrack.title} className={styles.cover} />
        ) : (
          <div className={styles.coverPlaceholder}>🎵</div>
        )}
        <div className={styles.meta}>
          <div className={styles.title}>{currentTrack.title}</div>
          <div className={styles.artist}>{currentTrack.artist}</div>
        </div>
      </div>

      <div className={styles.volumeSection}>
        <span>🔊</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => changeVolume(Number(e.target.value))}
          className={styles.volumeSlider}
        />
      </div>
    </div>
  );
}
