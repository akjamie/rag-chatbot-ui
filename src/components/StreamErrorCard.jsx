import { Box, Button, Chip, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';

function StreamErrorCard({ message, stage, onRetry }) {
  return (
    <Box
      data-testid="stream-error-card"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        px: 2.25,
        py: 1.75,
        borderRadius: '14px',
        border: '1px solid',
        borderColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(248, 113, 113, 0.28)' : 'rgba(220, 38, 38, 0.18)',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(127, 29, 29, 0.16)' : '#FEF8F8',
        borderLeft: '3px solid',
        borderLeftColor: (theme) => (theme.palette.mode === 'dark' ? '#F87171' : '#DC2626'),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, minWidth: 0 }}>
        <ErrorOutlineIcon
          sx={{
            fontSize: 19,
            mt: 0.25,
            flexShrink: 0,
            color: (theme) => (theme.palette.mode === 'dark' ? '#FCA5A5' : '#DC2626'),
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: (theme) => (theme.palette.mode === 'dark' ? '#FEE2E2' : '#7F1D1D'),
                wordBreak: 'break-word',
              }}
            >
              {message || 'Something went wrong while generating a response.'}
            </Typography>
            {stage && (
              <Chip
                size="small"
                label={`Stage: ${stage}`}
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(248, 113, 113, 0.16)' : 'rgba(220, 38, 38, 0.08)',
                  color: (theme) => (theme.palette.mode === 'dark' ? '#FCA5A5' : '#B91C1C'),
                }}
              />
            )}
          </Box>
        </Box>
      </Box>

      {onRetry && (
        <Button
          size="small"
          variant="outlined"
          onClick={onRetry}
          startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
          sx={{
            flexShrink: 0,
            borderRadius: '8px',
            px: 1.5,
            py: 0.5,
            textTransform: 'none',
            fontWeight: 500,
            fontSize: '0.8rem',
            bgcolor: 'background.paper',
            borderColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(248, 113, 113, 0.35)' : 'rgba(220, 38, 38, 0.25)',
            color: (theme) => (theme.palette.mode === 'dark' ? '#FCA5A5' : '#B91C1C'),
            transition: 'all 150ms ease',
            '&:hover': {
              borderColor: '#DC2626',
              bgcolor: '#DC2626',
              color: '#FFFFFF',
            },
          }}
        >
          Retry
        </Button>
      )}
    </Box>
  );
}

export default StreamErrorCard;
