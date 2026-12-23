import { useState } from 'react';
import { Box, Button, Collapse, Link, Typography } from '@mui/material';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { resolveCitationHref } from '../utils/citations';

function extractHostname(url) {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/**
 * Collapsible citation bar shown below an assistant answer.
 * Defaults to a single compact toggle ("View N sources") so long answers
 * don't accumulate two rows of truncated titles; expands to full readable rows.
 */
function SourcesBar({ citations = [], onSelectCitation }) {
  const [expanded, setExpanded] = useState(false);

  if (!Array.isArray(citations) || citations.length === 0) return null;

  const count = citations.length;
  const normalizedList = citations.map((citation, index) => {
    const isObj = citation && typeof citation === 'object';
    const safeHref = resolveCitationHref(citation);
    const normalized = isObj
      ? { ...citation, marker: citation.marker || index + 1 }
      : { marker: index + 1, title: String(citation || ''), source: safeHref };
    return {
      normalized,
      safeHref,
      hostname: extractHostname(safeHref),
      title: normalized.title || normalized.source || `Source ${normalized.marker}`,
      key: normalized.chunk_id || normalized.doc_id || normalized.source || `cit-${index}`,
    };
  });

  return (
    <Box sx={{ mt: 2 }}>
      <Button
        size="small"
        variant="outlined"
        data-testid="sources-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        startIcon={<MenuBookOutlinedIcon sx={{ fontSize: 15 }} />}
        endIcon={expanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
        sx={{
          textTransform: 'none',
          fontSize: '0.78rem',
          fontWeight: 600,
          borderRadius: '999px',
          px: 1.5,
          py: 0.45,
          borderColor: 'divider',
          color: 'text.primary',
          bgcolor: (theme) =>
            theme.palette.mode === 'dark'
              ? 'rgba(255, 255, 255, 0.04)'
              : 'rgba(14, 124, 102, 0.04)',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(20, 184, 166, 0.12)'
                : 'rgba(14, 124, 102, 0.08)',
          },
        }}
      >
        {expanded ? 'Hide' : 'View'} {count} {count === 1 ? 'source' : 'sources'}
      </Button>

      <Collapse in={expanded} unmountOnExit>
        <Box
          data-testid="sources-expanded-list"
          sx={{
            mt: 1,
            borderRadius: '10px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC',
            overflow: 'hidden',
          }}
        >
          {normalizedList.map(({ normalized, safeHref, hostname, title, key }, idx) => {
            const label = `[${normalized.marker}] ${title}${normalized.page_no ? ` · p.${normalized.page_no}` : ''}`;
            return (
              <Box
                key={key}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.25,
                  px: 1.5,
                  py: 0.9,
                  borderBottom: idx < normalizedList.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                  '&:hover': {
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'rgba(20, 184, 166, 0.08)'
                        : 'rgba(14, 124, 102, 0.05)',
                  },
                }}
              >
                <Box
                  component="button"
                  type="button"
                  onClick={() => onSelectCitation?.(normalized)}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1,
                    textAlign: 'left',
                    border: 'none',
                    bgcolor: 'transparent',
                    p: 0,
                    cursor: 'pointer',
                    color: 'inherit',
                    fontFamily: 'inherit',
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      flexShrink: 0,
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      px: 0.65,
                      py: 0.15,
                      borderRadius: '6px',
                      bgcolor: (theme) =>
                        theme.palette.mode === 'dark'
                          ? 'rgba(20, 184, 166, 0.18)'
                          : 'rgba(14, 124, 102, 0.1)',
                      color: 'primary.main',
                      lineHeight: 1.4,
                      mt: 0.1,
                    }}
                  >
                    {normalized.marker}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: '0.82rem',
                        fontWeight: 500,
                        lineHeight: 1.4,
                        wordBreak: 'break-word',
                        color: 'text.primary',
                      }}
                    >
                      {label}
                    </Typography>
                    {(hostname || normalized.heading_path || normalized.source_type) && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', fontSize: '0.72rem', mt: 0.15 }}
                      >
                        {hostname || normalized.heading_path || normalized.source_type}
                      </Typography>
                    )}
                  </Box>
                </Box>

                {safeHref && (
                  <Link
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${label}`}
                    onClick={(e) => e.stopPropagation()}
                    sx={{
                      flexShrink: 0,
                      color: 'text.secondary',
                      display: 'inline-flex',
                      alignItems: 'center',
                      p: 0.25,
                      '&:hover': { color: 'primary.main' },
                    }}
                  >
                    <OpenInNewIcon sx={{ fontSize: 15 }} />
                  </Link>
                )}
              </Box>
            );
          })}
        </Box>
      </Collapse>
    </Box>
  );
}

export default SourcesBar;
