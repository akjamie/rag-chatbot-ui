import { Typography, IconButton, Box, Tooltip, Button } from '@mui/material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useTheme } from '../contexts/ThemeContext';

const KB_UI_URL = import.meta.env.VITE_KB_UI_URL || 'http://127.0.0.1:5174';

function TopBar() {
  const { isDarkMode, toggleTheme } = useTheme();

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
          AI Chat
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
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
