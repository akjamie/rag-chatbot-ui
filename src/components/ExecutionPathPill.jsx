import { useState } from 'react';
import { Box, ButtonBase, Collapse, Typography } from '@mui/material';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

function ExecutionPathPill({ traceSummary, confidence }) {
  const [expanded, setExpanded] = useState(false);

  const hasConfidence = typeof confidence === 'number';
  const nodes = Array.isArray(traceSummary?.nodes) ? traceSummary.nodes : [];
  // Hide empty fallback "rag" pills when there is no engine/node path or confidence score to show.
  if (nodes.length === 0 && !traceSummary?.engine && (!hasConfidence || confidence === 0)) {
    return null;
  }

  const engine = traceSummary?.engine || 'rag';
  const docCount = typeof traceSummary?.doc_count === 'number' ? traceSummary.doc_count : null;

  const parts = [engine];
  if (docCount !== null) {
    parts.push(`${docCount} ${docCount === 1 ? 'source' : 'sources'}`);
  }
  if (hasConfidence) {
    parts.push(`${Math.round(confidence * 100)}% confidence`);
  }

  const isExpandable = nodes.length > 0;

  return (
    <Box sx={{ mb: 1.25 }}>
      <ButtonBase
        onClick={isExpandable ? () => setExpanded((prev) => !prev) : undefined}
        disabled={!isExpandable}
        aria-expanded={isExpandable ? expanded : undefined}
        aria-label={isExpandable ? 'Toggle execution path' : undefined}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.25,
          py: 0.35,
          borderRadius: 999,
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.secondary',
          fontSize: '0.75rem',
          lineHeight: 1.4,
          cursor: isExpandable ? 'pointer' : 'default',
          '&:hover': isExpandable
            ? { bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)') }
            : undefined,
        }}
      >
        <AccountTreeOutlinedIcon sx={{ fontSize: 14 }} />
        <Typography component="span" variant="caption" sx={{ fontSize: '0.75rem', color: 'inherit' }}>
          {parts.join(' · ')}
        </Typography>
        {isExpandable && (expanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />)}
      </ButtonBase>
      {isExpandable && (
        <Collapse in={expanded}>
          <Box
            sx={{
              mt: 0.75,
              px: 1.5,
              py: 0.75,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: (theme) =>
                theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
              {nodes.join(' → ')}
            </Typography>
          </Box>
        </Collapse>
      )}
    </Box>
  );
}

export default ExecutionPathPill;
