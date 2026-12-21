import { apiRequest } from './client';

export const tracksApi = {
  getAll() {
    return apiRequest('/api/tracks');
  },

  getMyTracks() {
    return apiRequest('/api/tracks/my');
  },

  getByUserId(userId) {
    return apiRequest(`/api/tracks/user/${userId}`);
  },

  uploadTrack(title, file) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);

    return apiRequest('/api/tracks/upload', {
      method: 'POST',
      body: formData,
    });
  },

  deleteTrack(id) {
    return apiRequest(`/api/tracks/${id}`, {
      method: 'DELETE',
    });
  },
};
