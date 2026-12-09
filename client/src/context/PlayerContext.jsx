import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const PlayerContext = createContext(null);

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};

export const PlayerProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const audioRef = useRef(new Audio());

  const [playlist, setPlaylist] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null); // { id, title, artist, audioUrl, coverUrl }
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

// Останавливаем и очищаем плеер при выходе из аккаунта
  const stopPlayer = () => {
    const audio = audioRef.current;
    audio.pause();
    audio.currentTime = 0;
    audio.src = '';
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
    setDuration(0);
    setPlaylist([]);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      stopPlayer();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Запустить трек (опционально можно передать весь список треков как очередь)
  const playTrack = (track, trackList = null) => {
    const audio = audioRef.current;

    if (trackList) {
      setPlaylist(trackList);
    }

    if (currentTrack?.id === track.id) {
      togglePlay();
      return;
    }

    setCurrentTrack(track);
    audio.src = track.audioUrl;
    audio.play()
      .then(() => setIsPlaying(true))
      .catch((err) => console.error('Ошибка воспроизведения:', err));
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error('Ошибка воспроизведения:', err));
    }
  };

  const playNext = () => {
    if (!currentTrack || playlist.length === 0) return;
    const currentIndex = playlist.findIndex((t) => t.id === currentTrack.id);
    if (currentIndex !== -1 && currentIndex + 1 < playlist.length) {
      playTrack(playlist[currentIndex + 1]);
    }
  };

  const playPrev = () => {
    if (!currentTrack || playlist.length === 0) return;
    if (audioRef.current.currentTime > 3) {
      seek(0);
      return;
    }
    const currentIndex = playlist.findIndex((t) => t.id === currentTrack.id);
    if (currentIndex > 0) {
      playTrack(playlist[currentIndex - 1]);
    }
  };

  const seek = (time) => {
    const audio = audioRef.current;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const changeVolume = (newVolume) => {
    const clamped = Math.max(0, Math.min(1, newVolume));
    audioRef.current.volume = clamped;
    setVolume(clamped);
  };

    return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        playTrack,
        togglePlay,
        stopPlayer,
        playNext,
        playPrev,
        seek,
        changeVolume,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );

};
