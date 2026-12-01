import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import styles from './AuthModal.module.css';

const API_URL = 'http://localhost:8081/api/auth';

const AuthModal = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setError('');
    setSuccess('');
    setIsRegisterMode(false);
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const formData = new FormData(e.target);
    const data = {
      email: formData.get('email'),
      password: formData.get('password'),
      fullName: formData.get('fullName') || ''
    };

    setIsLoading(true);

    try {
      if (isRegisterMode) {
        const response = await fetch(`${API_URL}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: data.fullName,
            email: data.email,
            password: data.password
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = 'Ошибка регистрации';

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

        setSuccess('Регистрация успешна! Теперь войдите.');
        setTimeout(() => setIsRegisterMode(false), 3000);
      } else {
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: data.email,
            password: data.password
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          let errorMessage = 'Неверный email или пароль';

          if (errorText) {
            try {
              const errData = JSON.parse(errorText);
              errorMessage = errData.message || errorMessage;
            } catch {
              errorMessage = errorText;
            }
          }
          throw new Error(errorMessage);
        }

        const resData = await response.json();
        const token = resData.token;

        if (token) {
          login(token);
          setSuccess('Успешный вход! Перенаправление...');

          setTimeout(() => {
            if (onClose) onClose();
            navigate('/dashboard');
          }, 600);
        } else {
          throw new Error('Сервер не вернул токен авторизации');
        }
      }
    } catch (err) {
      setError(err.message || 'Ошибка при обработке данных');
      console.error('Auth error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Закрыть"
        >
          &times;
        </button>

        <div>
          <h2 className={styles.title}>
            {isRegisterMode ? 'Регистрация' : 'Вход в аккаунт'}
          </h2>

          {success && <p className={styles.success} role="alert">{success}</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}

          <form onSubmit={handleSubmit} className={styles.form}>
            {isRegisterMode && (
              <div className={styles.formGroup}>
                <label htmlFor="fullName" className={styles.label}>Имя и фамилия</label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  className={styles.input}
                  placeholder="Иван Иванов"
                  required
                />
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="email-auth" className={styles.label}>Email</label>
              <input
                type="email"
                id="email-auth"
                name="email"
                className={styles.input}
                placeholder="example@mail.com"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password-auth" className={styles.label}>Пароль</label>
              <input
                type="password"
                id="password-auth"
                name="password"
                className={styles.input}
                placeholder={isRegisterMode ? 'Минимум 8 символов' : 'Введите пароль'}
                minLength={isRegisterMode ? 8 : undefined}
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={isLoading}>
              {isLoading ? 'Загрузка...' : (isRegisterMode ? 'Зарегистрироваться' : 'Войти')}
            </button>
          </form>

          <div className={styles.toggle}>
            {isRegisterMode ? (
              <span>
                Уже есть аккаунт?{' '}
                <button type="button" className={styles.toggleBtn} onClick={() => setIsRegisterMode(false)}>
                  Войти
                </button>
              </span>
            ) : (
              <span>
                Нет аккаунта?{' '}
                <button type="button" className={styles.toggleBtn} onClick={() => setIsRegisterMode(true)}>
                  Зарегистрироваться
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
