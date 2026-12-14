const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8082';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const isFormData = options.body instanceof FormData;

  const headers = {
    // Если отправляем файл (FormData), не ставим application/json — браузер сам задаст multipart/form-data
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Нет связи с сервером. Проверьте подключение к интернету.');
  }

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
      throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
    }

    if (response.status >= 500) {
      throw new Error('Сервер временно недоступен. Попробуйте чуть позже.');
    }

    const errorText = await response.text();
    let errorMessage = 'Не удалось выполнить запрос. Попробуйте ещё раз.';

    if (errorText) {
      try {
        const errData = JSON.parse(errorText);
        if (typeof errData === 'string') {
          errorMessage = errData;
        } else if (errData.message) {
          errorMessage = errData.message;
        } else if (errData.errors) {
          errorMessage = Object.values(errData.errors).flat().join(', ');
        } else if (errData.title) {
          errorMessage = errData.title;
        }
      } catch {
        errorMessage = errorText;
      }
    }

    throw new Error(errorMessage);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}
