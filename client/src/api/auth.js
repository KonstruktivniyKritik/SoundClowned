import { apiRequest } from './client';

const IDENTITY_URL = import.meta.env.VITE_IDENTITY_API_URL || 'http://localhost:8081';

export const authApi = {
  login(email, password) {
    return apiRequest(IDENTITY_URL, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(username, email, password) {
    return apiRequest(IDENTITY_URL, '/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  },
};
