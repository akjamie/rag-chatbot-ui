import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ChatPage from './pages/ChatPage';
import LoginPage from './pages/LoginPage';
import TopBar from './components/TopBar';
import { ThemeProvider } from './contexts/ThemeContext';
import { Box } from '@mui/material';
import { useState, useEffect } from 'react';
import { getAuthConfig } from './services/api';
import { getStoredAccessToken, clearOidcSession } from './services/oidcAuth';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const storedUser = localStorage.getItem('user');
      let parsed = null;
      if (storedUser) {
        try {
          parsed = JSON.parse(storedUser);
        } catch {
          clearOidcSession();
        }
      }
      if (parsed?.auth_mode === 'oidc' && !getStoredAccessToken()) {
        clearOidcSession();
        parsed = null;
      }
      try {
        const cfg = await getAuthConfig();
        if (cfg?.oidc_enabled && (!parsed || parsed.auth_mode !== 'oidc' || !getStoredAccessToken())) {
          clearOidcSession();
          parsed = null;
        }
      } catch {
        // Keep parsed state if auth config check fails transiently
      }
      if (active) {
        setUser(parsed);
        setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return null;
  }

  if (!user) {
    return (
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: 'background.default', overflow: 'hidden' }}>
          <TopBar user={user} />
          <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'hidden' }}>
            <Routes>
              <Route path="/" element={<ChatPage user={user} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Box>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
