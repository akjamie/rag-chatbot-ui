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
        gap: 1.5,
        px: 2,
        py: 1.5,
        borderRadius: '12px',
        border: '1px solid',
        borderColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(248, 113, 113, 0.35)' : '#FECACA',
        bgcolor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(127, 29, 29, 0.22)' : '#FEF2F2',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
        <ErrorOutlineIcon
          sx={{
            fontSize: 20,
            mt: 0.2,
            color: (theme) => (theme.palette.mode === 'dark' ? '#FCA5A5' : '#DC2626'),
          }}
        />
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.25 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: (theme) => (theme.palette.mode === 'dark' ? '#FECACA' : '#991B1B'),
              }}
            >
              {message || 'An error occurred while streaming the response.'}
            </Typography>
            {stage && (
              <Chip
                size="small"
                label={`Stage: ${stage}`}
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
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
          startIcon={<RefreshIcon fontSize="small" />}
          sx={{
            flexShrink: 0,
            borderRadius: '8px',
            textTransform: 'none',
            fontWeight: 500,
            borderColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(248, 113, 113, 0.45)' : '#FCA5A5',
            color: (theme) => (theme.palette.mode === 'dark' ? '#FCA5A5' : '#DC2626'),
            transition: 'all 150ms ease',
            '&:hover': {
              borderColor: '#DC2626',
              bgcolor: '#DC2626',
              color: '#FFFFFF',
            },
            '&:focus-visible': {
              outline: '2px solid #DC2626',
              outlineOffset: 2,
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
