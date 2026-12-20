import { useState, useEffect } from 'react';
import { Typography, IconButton, Box, Tooltip, Chip, Button } from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import BugReportOutlinedIcon from '@mui/icons-material/BugReportOutlined';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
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
        px: { xs: 2, md: 2.5 },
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
          }}
        >
          <GridViewRoundedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.96rem', letterSpacing: '-0.01em' }}>
          Knowledge Chat
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Tooltip title={debugMode ? 'Debug Trace Mode: ON' : 'Debug Trace Mode: OFF'}>
          <Chip
            size="small"
            icon={<BugReportOutlinedIcon sx={{ fontSize: 15 }} />}
            label={debugMode ? 'Debug on' : 'Debug off'}
            color={debugMode ? 'primary' : 'default'}
            variant="outlined"
            onClick={handleToggleDebugMode}
            data-testid="debug-mode-toggle"
            sx={{
              fontWeight: 600,
              fontSize: '0.76rem',
              cursor: 'pointer',
              borderRadius: '8px',
              height: 28,
              bgcolor: debugMode
                ? (theme) => theme.palette.mode === 'dark' ? 'rgba(20, 184, 166, 0.14)' : 'rgba(14, 124, 102, 0.08)'
                : 'transparent',
              borderColor: debugMode
                ? (theme) => theme.palette.mode === 'dark' ? 'rgba(20, 184, 166, 0.35)' : 'rgba(14, 124, 102, 0.25)'
                : 'divider',
            }}
          />
        </Tooltip>

        <Button
          component="a"
          href={KB_UI_URL}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          variant="outlined"
          endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
          sx={{
            height: 28,
            px: 1.25,
            fontSize: '0.76rem',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '8px',
            borderColor: 'divider',
            color: 'text.primary',
            display: { xs: 'none', sm: 'inline-flex' },
            '&:hover': {
              borderColor: 'primary.main',
              color: 'primary.main',
              bgcolor: 'transparent',
            },
          }}
        >
          Knowledge Base
        </Button>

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
