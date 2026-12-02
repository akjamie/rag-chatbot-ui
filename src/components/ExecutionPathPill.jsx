import { useState } from 'react';
import { Box, Chip, Collapse, Typography } from '@mui/material';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

function ExecutionPathPill({ traceSummary, confidence }) {
  const [expanded, setExpanded] = useState(false);

  if (!traceSummary && typeof confidence !== 'number') {
    return null;
  }

  const engine = traceSummary?.engine || 'rag';
  const nodes = Array.isArray(traceSummary?.nodes) ? traceSummary.nodes : [];
  const docCount = typeof traceSummary?.doc_count === 'number' ? traceSummary.doc_count : null;

  const parts = [engine];
  if (docCount !== null) {
    parts.push(`${docCount} ${docCount === 1 ? 'source' : 'sources'}`);
  }
  if (typeof confidence === 'number' && confidence > 0) {
    parts.push(`${Math.round(confidence * 100)}% confidence`);
  }

  return (
    <Box sx={{ mb: 1.25 }}>
      <Chip
        size="small"
        variant="outlined"
        icon={<AccountTreeOutlinedIcon sx={{ fontSize: 14 }} />}
        deleteIcon={expanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
        onDelete={nodes.length > 0 ? () => setExpanded((prev) => !prev) : undefined}
        onClick={nodes.length > 0 ? () => setExpanded((prev) => !prev) : undefined}
        label={parts.join(' · ')}
        sx={{
          borderColor: 'divider',
          color: 'text.secondary',
          bgcolor: 'transparent',
          fontSize: '0.75rem',
          height: 26,
          '& .MuiChip-label': { px: 1 },
        }}
      />
      {nodes.length > 0 && (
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
