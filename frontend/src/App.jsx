import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import ExplorePage from './pages/ExplorePage';

/* ════════════════════════════════════════════
   AUTH CONTEXT
════════════════════════════════════════════ */
export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/* ════════════════════════════════════════════
   LOADING SCREEN
════════════════════════════════════════════ */
function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      height: '100vh',
      gap: '16px',
    }}>
      <div style={{ fontSize: '56px', animation: 'float 2s ease-in-out infinite' }}>🌸</div>
      <p style={{
        fontFamily: 'Pacifico, cursive',
        fontSize: '28px',
        background: 'linear-gradient(135deg, #FF6B9D, #C084FC)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}>
        PookieGram
      </p>
      <div className="spinner" style={{ width: '28px', height: '28px' }} />
    </div>
  );
}

/* ════════════════════════════════════════════
   PROTECTED ROUTE
════════════════════════════════════════════ */
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/auth" replace />;
}

/* ════════════════════════════════════════════
   APP ROOT
════════════════════════════════════════════ */
function App() {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate session from localStorage on mount
  useEffect(() => {
    try {
      const storedUser  = localStorage.getItem('pg_user');
      const storedToken = localStorage.getItem('pg_token');
      if (storedUser && storedToken) {
        setUserState(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem('pg_user');
      localStorage.removeItem('pg_token');
    } finally {
      setLoading(false);
    }
  }, []);

  const authValue = {
    user,

    /** Call after successful login / register */
    login: (userData, token) => {
      localStorage.setItem('pg_user',  JSON.stringify(userData));
      localStorage.setItem('pg_token', token);
      setUserState(userData);
    },

    /** Update local user data (e.g. after profile edit) */
    updateUser: (updatedData) => {
      const merged = { ...user, ...updatedData };
      localStorage.setItem('pg_user', JSON.stringify(merged));
      setUserState(merged);
    },

    /** Clear session */
    logout: () => {
      localStorage.removeItem('pg_user');
      localStorage.removeItem('pg_token');
      setUserState(null);
    },
  };

  if (loading) return <LoadingScreen />;

  return (
    <AuthContext.Provider value={authValue}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route
            path="/auth"
            element={user ? <Navigate to="/" replace /> : <AuthPage />}
          />

          {/* Protected */}
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
          <Route path="/profile/:username" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
