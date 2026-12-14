import { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Tooltip,
  Button,
  Chip,
  Menu,
  MenuItem
} from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { useTheme } from '../contexts/ThemeContext';
import UserAvatar from './UserAvatar';
import { getInitialDebugMode, setStoredDebugMode, subscribeDebugMode } from '../utils/debugMode';

const KB_UI_URL = import.meta.env.VITE_KB_UI_URL || 'http://127.0.0.1:5174';

function TopBar({ user }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [debugMode, setDebugMode] = useState(getInitialDebugMode);

  useEffect(() => {
    return subscribeDebugMode(setDebugMode);
  }, []);

  const handleToggleDebugMode = () => {
    const next = !debugMode;
    setDebugMode(next);
    setStoredDebugMode(next);
  };

  const handleLogout = () => {
    setAnchorEl(null);
    localStorage.removeItem('user');
    window.location.reload();
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(11, 17, 32, 0.85)' : 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: 1,
        borderColor: 'divider',
        color: 'text.primary'
      }}
    >
      <Toolbar sx={{ minHeight: 60, px: { xs: 2, md: 3 }, gap: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexGrow: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              bgcolor: 'primary.main',
              color: '#fff',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <AutoAwesomeOutlinedIcon sx={{ fontSize: 18 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
              RAG Chatbot
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontFamily: '"JetBrains Mono", monospace', fontSize: '0.7rem' }}
            >
              qwen3.8-flash · bge-reranker-v2-m3 · laya shadow
            </Typography>
          </Box>
          <Chip
            size="small"
            label="Chat Console"
            color="primary"
            variant="outlined"
            sx={{ ml: 1, display: { xs: 'none', sm: 'inline-flex' }, height: 22, fontSize: '0.72rem' }}
          />
        </Box>

        <Tooltip title={debugMode ? 'Debug Trace Mode: ON' : 'Debug Trace Mode: OFF'}>
          <Chip
            size="small"
            icon={<BugReportOutlinedIcon fontSize="small" />}
            label={debugMode ? 'Debug: ON' : 'Debug: OFF'}
            color={debugMode ? 'primary' : 'default'}
            variant={debugMode ? 'filled' : 'outlined'}
            onClick={handleToggleDebugMode}
            data-testid="debug-mode-toggle"
            sx={{ fontWeight: 600, cursor: 'pointer', borderRadius: '8px' }}
          />
        </Tooltip>

        <Button
          component="a"
          href={KB_UI_URL}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          variant="outlined"
          endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
          sx={{ borderColor: 'divider', color: 'text.primary', display: { xs: 'none', sm: 'inline-flex' } }}
        >
          Knowledge Base
        </Button>

        <Tooltip title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}>
          <IconButton onClick={toggleTheme} size="small" aria-label="Toggle color theme">
            {isDarkMode ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} size="small" aria-label="Account menu">
          <UserAvatar name={user?.name || 'User'} />
        </IconButton>
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
          <MenuItem disabled sx={{ fontSize: '0.8rem', opacity: 0.8 }}>
            User: {user?.name || user?.id || '123'}
          </MenuItem>
          <MenuItem onClick={handleLogout}>Sign out</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
