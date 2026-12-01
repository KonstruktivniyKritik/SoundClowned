import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import styles from './LandingPage.module.css';

function LandingPage({ onOpenAuth }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className={styles.landingContainer}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.logo}>SOUNDCLOWNED</h1>
        </div>
      </header>

      <main className={styles.heroSection}>
        <h2 className={styles.tagline}>
          Откройте для себя больше музыки. Слушайте, <br />
          загружайте и делитесь с миллионами.
        </h2>

        <p className={styles.description}>
          Присоединяйтесь к крупнейшему в мире сообществу артистов, фанатов и аудиофилов.
          Начните слушать тысячи часов бесплатной музыки прямо сейчас.
        </p>

        {isAuthenticated ? (
          <button
            className={styles.authButton}
            onClick={() => navigate('/dashboard')}
          >
            Перейти в личный кабинет
          </button>
        ) : (
          <button
            className={styles.authButton}
            onClick={onOpenAuth}
          >
            Войти на сайт
          </button>
        )}
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerText}>
          &copy; {new Date().getFullYear()} SOUNDCLOWNED. Все права на музыку принадлежат авторам.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
