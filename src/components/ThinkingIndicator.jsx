import { Box, Typography, keyframes } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.55; transform: scale(0.95); }
  50% { opacity: 1; transform: scale(1.05); }
`;

function ThinkingIndicator({ statusLabel }) {
  const cleanLabel = (statusLabel || 'AI is thinking').replace(/[.…]+$/, '').trim() || 'AI is thinking';

  return (
    <Box
      data-testid="thinking-indicator"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1.25,
        px: 1.75,
        py: 1,
        borderRadius: '12px',
        border: '1px solid',
        borderColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(148, 163, 184, 0.22)' : '#E2E8F0',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.75)' : '#F8FAFC',
        backgroundImage: (theme) =>
          theme.palette.mode === 'dark'
            ? 'linear-gradient(90deg, transparent 0%, rgba(96, 165, 250, 0.08) 50%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.06) 50%, transparent 100%)',
        backgroundSize: '200% 100%',
        animation: `${shimmer} 2.2s infinite linear`,
      }}
    >
      <AutoAwesomeIcon
        sx={{
          fontSize: 16,
          color: (theme) => (theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB'),
          animation: `${pulse} 1.6s ease-in-out infinite`,
        }}
      />
      <Typography
        variant="body2"
        sx={{
          fontWeight: 500,
          color: 'text.secondary',
          letterSpacing: '0.01em',
        }}
      >
        {cleanLabel}
      </Typography>
    </Box>
  );
}

export default ThinkingIndicator;
