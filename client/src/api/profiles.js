import { apiRequest } from './client';

export const profilesApi = {
  // Получить публичный профиль любого артиста
  getByUserId(userId) {
    return apiRequest(`/api/profiles/${userId}`);
  },

  // Обновить текстовые поля своего профиля
  updateMyProfile(displayName, bio, city) {
    return apiRequest('/api/profiles/me', {
      method: 'PUT',
      body: JSON.stringify({ displayName, bio, city }),
    });
  },

  // Загрузить новую аватарку в MinIO
  uploadAvatar(file) {
    const formData = new FormData();
    formData.append('file', file);

    return apiRequest('/api/profiles/avatar', {
      method: 'POST',
      body: formData,
    });
  },

  // Удалить текущую аватарку по запросу
  deleteAvatar() {
    return apiRequest('/api/profiles/avatar', {
      method: 'DELETE',
    });
  },
};
