import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Link,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import DOMPurify from 'dompurify';
import RichMessageContent from './RichMessageContent';
import { detectSourceFormat, resolveCitationHref } from '../utils/citations';

const SANITIZE_CONFIG = {
  USE_PROFILES: { html: true },
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
  FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
};

function EvidenceDrawer({ open, citation, onClose }) {
  const safeHref = resolveCitationHref(citation);
  const title = citation?.title || citation?.source || 'Source Evidence';
  const headingPath = Array.isArray(citation?.heading_path)
    ? citation.heading_path.filter(Boolean).join(' > ')
    : citation?.heading_path;
  const pageNo = citation?.page_no;
  const snippet = citation?.snippet || citation?.page_content || '';
  const lastValidated = citation?.last_validated;
  const sensitivity = citation?.sensitivity;
  const sourceType = citation?.source_type;

  const detected = useMemo(() => detectSourceFormat(snippet, citation), [snippet, citation]);
  const [viewMode, setViewMode] = useState('rendered');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setViewMode('rendered');
    setCopied(false);
  }, [citation]);

  const sanitizedHtml = useMemo(() => {
    if (detected.format !== 'html') return '';
    return DOMPurify.sanitize(snippet, SANITIZE_CONFIG);
  }, [detected.format, snippet]);

  const handleCopy = async () => {
    if (!snippet) return;
    try {
      await navigator.clipboard?.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const supportsToggle = detected.format !== 'text' && Boolean(snippet);

  return (
    <Drawer
      anchor="right"
      open={Boolean(open && citation)}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 480, md: 540 },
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
              {safeHref ? (
                <Link
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  variant="subtitle1"
                  sx={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.35, wordBreak: 'break-word' }}
                >
                  {title}
                </Link>
              ) : (
                <Typography variant="subtitle1" sx={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.35, wordBreak: 'break-word' }}>
                  {title}
                </Typography>
              )}
            </Box>
            <IconButton size="small" aria-label="Close evidence drawer" onClick={onClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {safeHref && (
            <Link
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="evidence-source-url"
              sx={{
                mt: 0.75,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: '0.75rem',
                wordBreak: 'break-all',
              }}
            >
              {safeHref} <OpenInNewIcon sx={{ fontSize: 13, flexShrink: 0 }} />
            </Link>
          )}

          {headingPath && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: 'block', fontSize: '0.75rem' }}>
              {headingPath}
            </Typography>
          )}

          <Stack
            direction="row"
            spacing={0}
            sx={{
              mt: 1.5,
              flexWrap: 'wrap',
              gap: 0.75,
              '& .MuiChip-root': { fontSize: '0.73rem', height: 24 },
            }}
          >
            {citation.marker && (
              <Chip size="small" label={`Source [${citation.marker}]`} variant="outlined" />
            )}
            <Chip
              size="small"
              label={detected.label}
              color={detected.format === 'text' ? 'default' : 'primary'}
              variant="outlined"
              data-testid="evidence-format-badge"
            />
            {sourceType && (
              <Chip size="small" label={sourceType} variant="outlined" />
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

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' }}
            >
              Evidence Snippet
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {supportsToggle && (
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={viewMode}
                  onChange={(_e, next) => {
                    if (next) setViewMode(next);
                  }}
                  aria-label="Evidence view mode"
                  data-testid="evidence-view-toggle"
                  sx={{ '& .MuiToggleButton-root': { py: 0.25, px: 1, fontSize: '0.7rem', textTransform: 'none' } }}
                >
                  <ToggleButton value="rendered">Rendered</ToggleButton>
                  <ToggleButton value="raw">Raw</ToggleButton>
                </ToggleButtonGroup>
              )}
              {snippet && (
                <Tooltip title={copied ? 'Copied' : 'Copy snippet'}>
                  <IconButton size="small" aria-label="Copy evidence snippet" onClick={handleCopy}>
                    {copied ? <CheckIcon fontSize="inherit" color="success" /> : <ContentCopyIcon fontSize="inherit" />}
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Box>

          <Box
            data-testid="evidence-snippet-body"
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
            {!snippet ? (
              <Typography variant="body2" color="text.secondary">
                No snippet preview available for this source.
              </Typography>
            ) : viewMode === 'raw' ? (
              <Box
                component="pre"
                sx={{
                  m: 0,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: '0.82rem',
                  lineHeight: 1.65,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {snippet}
              </Box>
            ) : detected.format === 'html' ? (
              <Box
                data-testid="evidence-html-rendered"
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                sx={{
                  fontSize: '0.875rem',
                  lineHeight: 1.65,
                  fontFamily: 'inherit',
                  wordBreak: 'break-word',
                  '& h1, & h2, & h3, & h4': { mt: 1.5, mb: 0.75, fontWeight: 600, lineHeight: 1.35 },
                  '& h1': { fontSize: '1.05rem' },
                  '& h2': { fontSize: '0.975rem' },
                  '& h3': { fontSize: '0.9rem' },
                  '& p': { mt: 0, mb: 1.25 },
                  '& ul, & ol': { pl: 2.5, my: 0.75 },
                  '& table': { width: '100%', borderCollapse: 'collapse', my: 1.25, fontSize: '0.82rem' },
                  '& th, & td': { border: '1px solid', borderColor: 'divider', px: 1, py: 0.6, textAlign: 'left' },
                  '& th': { bgcolor: 'action.hover', fontWeight: 600 },
                  '& pre': { p: 1.25, borderRadius: 1, bgcolor: 'action.hover', overflowX: 'auto', fontSize: '0.82rem' },
                  '& code': { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', fontSize: '0.82rem' },
                  '& a': { color: 'primary.main' },
                }}
              />
            ) : detected.format === 'markdown' ? (
              <Box
                data-testid="evidence-markdown-rendered"
                sx={{ fontSize: '0.875rem', lineHeight: 1.65, fontFamily: 'inherit' }}
              >
                <RichMessageContent content={snippet} />
              </Box>
            ) : detected.format === 'json' ? (
              <Box
                component="pre"
                data-testid="evidence-json-rendered"
                sx={{
                  m: 0,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  fontSize: '0.82rem',
                  lineHeight: 1.65,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {detected.pretty}
              </Box>
            ) : (
              <Typography variant="body2" sx={{ fontSize: '0.875rem', lineHeight: 1.65, fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>
                {snippet}
              </Typography>
            )}
          </Box>

          {safeHref && (
            <Box sx={{ mt: 2 }}>
              <Link
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.82rem', fontWeight: 500 }}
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
