import { Box, Chip, Divider, Drawer, IconButton, Link, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';

const getSafeCitationUrl = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
};

function EvidenceDrawer({ open, citation, onClose }) {
  const safeHref = getSafeCitationUrl(citation?.url || citation?.source);
  const title = citation?.title || citation?.source || 'Source Evidence';
  const headingPath = citation?.heading_path;
  const pageNo = citation?.page_no;
  const snippet = citation?.snippet || citation?.page_content;
  const lastValidated = citation?.last_validated;
  const sensitivity = citation?.sensitivity;

  return (
    <Drawer
      anchor="right"
      open={Boolean(open && citation)}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 360 },
          p: 2.5,
          borderLeft: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      {citation && (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <DescriptionOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                {title}
              </Typography>
            </Box>
            <IconButton size="small" aria-label="Close evidence drawer" onClick={onClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {headingPath && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block' }}>
              {headingPath}
            </Typography>
          )}

          <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 0.75 }}>
            {citation.marker && (
              <Chip size="small" label={`Source [${citation.marker}]`} variant="outlined" />
            )}
            {pageNo !== undefined && pageNo !== null && (
              <Chip size="small" label={`Page ${pageNo}`} variant="outlined" />
            )}
            {lastValidated && (
              <Chip size="small" label={`Verified ${lastValidated}`} color="success" variant="outlined" />
            )}
            {sensitivity && (
              <Chip size="small" label={sensitivity} variant="outlined" />
            )}
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 1 }}>
            Evidence Snippet
          </Typography>
          <Box
            sx={{
              p: 1.75,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
              flex: 1,
              overflowY: 'auto',
            }}
          >
            <Typography variant="body2" sx={{ lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
              {snippet || 'No snippet preview available for this source.'}
            </Typography>
          </Box>

          {safeHref && (
            <Box sx={{ mt: 2 }}>
              <Link
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.875rem' }}
              >
                Open original source <OpenInNewIcon sx={{ fontSize: 15 }} />
              </Link>
            </Box>
          )}
        </Box>
      )}
    </Drawer>
  );
}

export default EvidenceDrawer;
