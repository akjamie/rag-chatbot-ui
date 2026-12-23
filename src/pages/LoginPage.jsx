import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Button,
  Typography,
  Alert,
  Chip,
  CircularProgress
} from '@mui/material';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import { getAuthConfig } from '../services/api';
import { completeOidcCallback, startOidcLogin } from '../services/oidcAuth';

const CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL || 'http://127.0.0.1:8000';

function LoginPage() {
  const [authCfg, setAuthCfg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const callbackHandledRef = useRef(false);

  const loadAuthConfig = () => {
    setLoading(true);
    setError('');
    getAuthConfig()
      .then(async (cfg) => {
        if (!cfg?.oidc_enabled) {
          setError('OIDC authentication is not configured on the backend.');
          setAuthCfg(null);
          return;
        }
        setAuthCfg(cfg);
        if (window.location.search.includes('code=') && !callbackHandledRef.current) {
          callbackHandledRef.current = true;
          try {
            const userObj = await completeOidcCallback(cfg, CHAT_API_URL, '/login');
            if (userObj) {
              window.location.href = '/';
            }
          } catch (cbErr) {
            setError(cbErr.message || 'OIDC callback failed.');
          }
        }
      })
      .catch(() => {
        setError('Unable to reach authentication service. Please verify the backend and Keycloak are running.');
        setAuthCfg(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAuthConfig();
  }, []);

  const handleOidcLogin = async () => {
    if (!authCfg) return;
    try {
      await startOidcLogin(authCfg, '/login');
    } catch (err) {
      setError(err.message || 'Failed to start OIDC login.');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2
      }}
    >
      <Paper
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 420,
          borderRadius: '14px',
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 2.25
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              bgcolor: 'primary.main',
              color: '#fff',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <GridViewOutlinedIcon sx={{ fontSize: 20 }} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              AI Chat
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Assistant · AI Workspace
            </Typography>
          </Box>
          <Chip size="small" label="OIDC SSO" color="primary" variant="outlined" />
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        ) : authCfg?.oidc_enabled ? (
          <Button
            type="button"
            variant="contained"
            fullWidth
            size="large"
            onClick={handleOidcLogin}
          >
            Sign in with SSO
          </Button>
        ) : (
          <Button
            type="button"
            variant="outlined"
            fullWidth
            size="large"
            onClick={loadAuthConfig}
          >
            Retry connection
          </Button>
        )}
      </Paper>
    </Box>
  );
}

export default LoginPage;
