import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { PlayerProvider } from '@/context/PlayerContext';
import Navbar from '@/components/Navbar/Navbar';
import LandingPage from '@/pages/Landing/LandingPage';
import FeedPage from '@/pages/Feed/FeedPage';
import Dashboard from '@/pages/Dashboard/Dashboard';
import AuthModal from '@/components/AuthModal/AuthModal';
import AudioPlayer from '@/components/AudioPlayer/AudioPlayer';
import ArtistPage from '@/pages/Artist/ArtistPage';


function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="App">
      {/* Общая шапка навигации поверх всех страниц */}
      <Navbar onOpenAuth={() => setIsAuthModalOpen(true)} />

      <Routes>
        <Route
          path="/"
          element={<LandingPage onOpenAuth={() => setIsAuthModalOpen(true)} />}
        />
        <Route path="/feed" element={<FeedPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/artist/:userId" element={<ArtistPage />} />
      </Routes>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <AudioPlayer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </PlayerProvider>
    </AuthProvider>
  );
}

