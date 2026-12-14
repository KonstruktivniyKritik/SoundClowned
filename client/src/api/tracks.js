import { apiRequest } from './client';

export const tracksApi = {
  // Получить все треки на платформе
  getAll() {
    return apiRequest('/api/tracks');
  },

  // Получить треки текущего пользователя (из MongoDB по userId)
  getMyTracks() {
    return apiRequest('/api/tracks/my');
  },

  // Загрузить MP3-файл в MinIO и сохранить запись в MongoDB
  uploadTrack(title, file) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);

    return apiRequest('/api/tracks/upload', {
      method: 'POST',
      body: formData,
    });
  },
};
