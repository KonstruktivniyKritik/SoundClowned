import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function parseUserFromToken(token) {
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));

    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return null;
    }

    return {
      username: payload.sub || payload.email,
      email: payload.email,
      id: payload.id || payload.nameid || null,
      role: payload.role || 'User',
    };
  } catch (e) {
    console.error('Ошибка при декодировании токена:', e);
    localStorage.removeItem('token');
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem('token');
    return parseUserFromToken(savedToken);
  });

  const isAuthenticated = Boolean(user);

  const login = (token) => {
    const parsedUser = parseUserFromToken(token);
    if (parsedUser) {
      localStorage.setItem('token', token);
      setUser(parsedUser);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
