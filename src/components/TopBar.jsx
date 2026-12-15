import { useState, useEffect } from 'react';
import { Typography, IconButton, Box, Tooltip, Chip } from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import { useTheme } from '../contexts/ThemeContext';
import { getInitialDebugMode, setStoredDebugMode, subscribeDebugMode } from '../utils/debugMode';

const KB_UI_URL = import.meta.env.VITE_KB_UI_URL || 'http://127.0.0.1:5174';

function TopBar() {
  const { isDarkMode, toggleTheme } = useTheme();
  const [debugMode, setDebugMode] = useState(getInitialDebugMode);

  useEffect(() => {
    return subscribeDebugMode(setDebugMode);
  }, []);

  const handleToggleDebugMode = () => {
    const next = !debugMode;
    setDebugMode(next);
    setStoredDebugMode(next);
  };

  return (
    <Box
      component="header"
      sx={{
        height: 54,
        px: { xs: 2, md: 3 },
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: '8px',
            bgcolor: 'primary.main',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
            fontSize: '0.82rem'
          }}
        >
          RC
        </Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.92rem' }}>
          RAG Chatbot
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.disabled', fontSize: '0.85rem' }}>
          /
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
          Knowledge Chat
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.74rem',
            display: { xs: 'none', sm: 'inline' }
          }}
        >
          Hybrid Vector Index
        </Typography>

        <Tooltip title={debugMode ? 'Debug Trace Mode: ON' : 'Debug Trace Mode: OFF'}>
          <Chip
            size="small"
            icon={<BugReportOutlinedIcon fontSize="small" />}
            label={debugMode ? 'Debug: ON' : 'Debug: OFF'}
            color={debugMode ? 'primary' : 'default'}
            variant={debugMode ? 'filled' : 'outlined'}
            onClick={handleToggleDebugMode}
            data-testid="debug-mode-toggle"
            sx={{ fontWeight: 600, cursor: 'pointer', borderRadius: '8px', height: 26 }}
          />
        </Tooltip>

        <Chip
          component="a"
          href={KB_UI_URL}
          target="_blank"
          rel="noopener noreferrer"
          clickable
          size="small"
          label="● KB Console"
          sx={{
            height: 24,
            fontSize: '0.74rem',
            fontWeight: 600,
            color: 'primary.main',
            bgcolor: 'rgba(14, 124, 102, 0.09)',
            border: 'none',
            display: { xs: 'none', sm: 'inline-flex' }
          }}
        />

        <Tooltip title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}>
          <IconButton onClick={toggleTheme} size="small" aria-label="Toggle color theme">
            {isDarkMode ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}

export default TopBar;
