import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import styles from './Navbar.module.css';

export default function Navbar({ onOpenAuth }) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <NavLink to="/feed" className={styles.brand}>
            SOUNDCLOWNED
          </NavLink>
        </div>

        <div className={styles.right}>
          {isAuthenticated ? (
            <>
              <NavLink to={`/dashboard`} className={styles.userBadge}>
                👤 {user?.username}
              </NavLink>
              <button className={styles.logoutBtn} onClick={handleLogout}>
                Выйти
              </button>
            </>
          ) :  (
            <button className={styles.loginBtn} onClick={onOpenAuth}>
              Войти
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

