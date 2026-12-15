import { useState, useEffect, useRef } from 'react';
import { Box, Button, Chip, Collapse, Drawer, IconButton, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CloseIcon from '@mui/icons-material/Close';
import TerminalIcon from '@mui/icons-material/Terminal';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const MONO_FONT = 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace';

function formatPayload(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'object' && Object.keys(value).length === 0) return '';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function cleanSnippetText(text) {
  if (!text) return '';
  return String(text)
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function parseDocList(value) {
  if (Array.isArray(value) && value.some((item) => item && (item.page_content || item.content))) {
    return value;
  }
  if (value && typeof value === 'object' && Array.isArray(value.documents)) {
    return value.documents;
  }
  return null;
}

function StructuredPayloadView({ label, value, showRaw }) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'object' && Object.keys(value).length === 0) return null;
  const rawText = formatPayload(value);
  if (!rawText) return null;

  if (showRaw) {
    return (
      <Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.5 }}>
          {label} (Raw JSON)
        </Typography>
        <Box
          component="pre"
          sx={{
            m: 0,
            p: 1.5,
            borderRadius: '10px',
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#f8fafc'),
            border: '1px solid',
            borderColor: 'divider',
            fontFamily: MONO_FONT,
            fontSize: '0.76rem',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            wordBreak: 'break-word',
          }}
        >
          {rawText}
        </Box>
      </Box>
    );
  }

  const docs = parseDocList(value);
  if (docs) {
    return (
      <Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.75 }}>
          {label} · {docs.length} Document{docs.length === 1 ? '' : 's'}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {docs.map((doc, idx) => {
            const meta = doc.metadata || {};
            const source = meta.source || doc.source || `Document #${idx + 1}`;
            const snippet = cleanSnippetText(doc.page_content || doc.content || '');
            return (
              <Box
                key={idx}
                sx={{
                  p: 1.5,
                  borderRadius: '10px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#fafafa'),
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.75, flexWrap: 'wrap' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', fontFamily: MONO_FONT }}>
                    {source}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {meta.source_type && (
                      <Chip size="small" label={meta.source_type} sx={{ height: 18, fontSize: '0.65rem' }} />
                    )}
                    {meta.chunk_type && (
                      <Chip size="small" variant="outlined" label={meta.chunk_type} sx={{ height: 18, fontSize: '0.65rem' }} />
                    )}
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.55, color: 'text.primary', whiteSpace: 'pre-line' }}>
                  {snippet.slice(0, 420)}{snippet.length > 420 ? '…' : ''}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    );
  }

  if (typeof value === 'object' && !Array.isArray(value)) {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined && v !== null && v !== '');
    return (
      <Box>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.75 }}>
          {label}
        </Typography>
        <Box
          sx={{
            p: 1.5,
            borderRadius: '10px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#fafafa'),
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          {entries.map(([k, v]) => {
            const displayVal = typeof v === 'string' ? cleanSnippetText(v) : formatPayload(v);
            return (
              <Box key={k} sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, fontFamily: MONO_FONT, fontSize: '0.7rem' }}>
                  {k}
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '0.82rem', lineHeight: 1.5, overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>
                  {displayVal}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Box sx={{ p: 1.5, borderRadius: '10px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}>
        <Typography variant="body2" sx={{ fontSize: '0.82rem', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
          {cleanSnippetText(rawText)}
        </Typography>
      </Box>
    </Box>
  );
}

function getStepSummary(step) {
  const out = step?.output;
  if (!out || typeof out !== 'object') return '';
  if (out.error_type) return `${out.error_type}${out.error_message ? `: ${out.error_message}` : ''}`;
  if (out.route) return String(out.route);
  if (out.result) return String(out.result);
  if (typeof out.count === 'number') return `${out.count} docs`;
  if (Array.isArray(out.citations) && out.citations.length > 0) {
    return `${out.citations.length} citation${out.citations.length === 1 ? '' : 's'}`;
  }
  return '';
}

function getNodeVisual(step) {
  const isError = step?.phase === 'error' || step?.node === 'error';
  if (isError) {
    return {
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.14)',
      ring: 'rgba(239, 68, 68, 0.32)',
      Icon: ErrorOutlineIcon,
      label: step?.node || 'error',
    };
  }
  const node = (step?.node || '').toLowerCase();
  if (node.includes('router')) {
    return {
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.14)',
      ring: 'rgba(59, 130, 246, 0.32)',
      Icon: AltRouteIcon,
      label: step.node,
    };
  }
  if (node.includes('retriev') || step?.tool) {
    return {
      color: '#14b8a6',
      bg: 'rgba(20, 184, 166, 0.14)',
      ring: 'rgba(20, 184, 166, 0.32)',
      Icon: ManageSearchIcon,
      label: step?.tool || step.node,
    };
  }
  if (node.includes('llm') || step?.model) {
    return {
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.14)',
      ring: 'rgba(139, 92, 246, 0.32)',
      Icon: AutoAwesomeIcon,
      label: step.node || 'llm',
    };
  }
  return {
    color: '#64748b',
    bg: 'rgba(100, 116, 139, 0.14)',
    ring: 'rgba(100, 116, 139, 0.32)',
    Icon: RadioButtonCheckedIcon,
    label: step?.node || 'step',
  };
}

function ExecutionTracePanel({ traceSteps = [], debugMode = false, isStreaming = false }) {
  const hasError = traceSteps.some((s) => s?.phase === 'error' || s?.node === 'error');
  const [expanded, setExpanded] = useState(hasError || isStreaming);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);
  const wasStreamingRef = useRef(isStreaming);

  useEffect(() => {
    if (hasError) {
      setExpanded(true);
      return;
    }
    if (isStreaming) {
      setExpanded(true);
      wasStreamingRef.current = true;
    } else if (wasStreamingRef.current) {
      setExpanded(false);
      wasStreamingRef.current = false;
    }
  }, [hasError, isStreaming]);

  if (!debugMode || !Array.isArray(traceSteps) || traceSteps.length === 0) {
    return null;
  }

  const totalDurationMs = traceSteps.reduce(
    (acc, step) =>
      typeof step?.duration_ms === 'number' && step.phase !== 'start' ? acc + step.duration_ms : acc,
    0
  );
  const models = [...new Set(traceSteps.map((s) => s?.model).filter(Boolean))];
  const tools = [...new Set(traceSteps.map((s) => s?.tool).filter(Boolean))];

  const activeStep = selectedIndex !== null ? traceSteps[selectedIndex] : null;
  const activeInputText = formatPayload(activeStep?.input);
  const activeOutputText = formatPayload(activeStep?.output);
  const activeVisual = activeStep ? getNodeVisual(activeStep) : null;

  const handleSelectNode = (idx) => {
    setSelectedIndex(idx);
    setDrawerOpen(true);
  };

  return (
    <Box
      data-testid="execution-trace-panel"
      sx={{
        mb: 1.5,
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        borderRadius: '14px',
        border: '1px solid',
        borderColor: (theme) =>
          hasError
            ? theme.palette.mode === 'dark'
              ? 'rgba(248, 113, 113, 0.4)'
              : '#FECACA'
            : theme.palette.mode === 'dark'
            ? 'rgba(148, 163, 184, 0.18)'
            : '#E2E8F0',
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0F172A' : '#FFFFFF'),
        overflow: 'hidden',
      }}
    >
      {/* Header Toggle Bar */}
      <Box
        component="button"
        type="button"
        data-testid="execution-trace-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          px: 1.5,
          py: 1.1,
          border: 0,
          background: 'transparent',
          cursor: 'pointer',
          textAlign: 'left',
          color: 'text.primary',
          transition: 'background-color 150ms ease',
          '&:hover': {
            bgcolor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
          },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -2,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <TerminalIcon sx={{ fontSize: 16, color: hasError ? 'error.main' : 'primary.main' }} />
          <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.02em' }}>
            Execution Trace
          </Typography>

          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, mx: 0.25 }}>
            {traceSteps.map((step, i) => {
              const vis = getNodeVisual(step);
              return (
                <Box key={`dot-${i}`} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: vis.color,
                      boxShadow: `0 0 0 2px ${vis.bg}`,
                    }}
                  />
                  {i < traceSteps.length - 1 && (
                    <Box sx={{ width: 6, height: 1.5, bgcolor: 'divider', borderRadius: 1 }} />
                  )}
                </Box>
              );
            })}
          </Box>

          <Chip
            size="small"
            label={`${traceSteps.length} step${traceSteps.length === 1 ? '' : 's'}`}
            sx={{ height: 20, fontSize: '0.7rem', fontFamily: MONO_FONT }}
          />
          {models.map((m) => (
            <Chip
              key={m}
              size="small"
              color="primary"
              variant="outlined"
              label={m}
              sx={{ height: 20, fontSize: '0.7rem', fontFamily: MONO_FONT }}
            />
          ))}
          {tools.map((t) => (
            <Chip
              key={t}
              size="small"
              variant="outlined"
              label={t}
              sx={{ height: 20, fontSize: '0.7rem', fontFamily: MONO_FONT }}
            />
          ))}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          {totalDurationMs > 0 && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.4,
                color: 'text.secondary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <ScheduleIcon sx={{ fontSize: 13 }} />
              <Typography variant="caption" sx={{ fontFamily: MONO_FONT, fontSize: '0.72rem' }}>
                {Math.round(totalDurationMs)} ms
              </Typography>
            </Box>
          )}
          <ExpandMoreIcon
            sx={{
              fontSize: 18,
              color: 'text.secondary',
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 180ms ease',
            }}
          />
        </Box>
      </Box>

      {/* Vertical Circle Timeline */}
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box
          data-testid="trace-node-flow"
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            px: 1.75,
            py: 1.5,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {traceSteps.map((step, idx) => {
            const vis = getNodeVisual(step);
            const StepIcon = vis.Icon;
            const isSelected = drawerOpen && idx === selectedIndex;
            const summary = getStepSummary(step);
            const duration =
              typeof step?.duration_ms === 'number' && step.phase !== 'start'
                ? `${Math.round(step.duration_ms)} ms`
                : '';

            return (
              <Box
                key={`${step?.node || 'step'}-${idx}`}
                sx={{ display: 'flex', alignItems: 'stretch', gap: 1.25 }}
              >
                {/* Left Vertical Rail + Circle Node */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: 34,
                    flexShrink: 0,
                  }}
                >
                  <Box
                    component="button"
                    type="button"
                    data-testid={`trace-node-circle-${idx}`}
                    aria-pressed={isSelected}
                    aria-label={`Step ${idx + 1}: ${vis.label}`}
                    onClick={() => handleSelectNode(idx)}
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      border: '2px solid',
                      borderColor: vis.color,
                      bgcolor: isSelected ? vis.color : vis.bg,
                      color: isSelected ? '#ffffff' : vis.color,
                      display: 'grid',
                      placeItems: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 150ms ease',
                      boxShadow: isSelected ? `0 0 0 4px ${vis.ring}` : 'none',
                      '&:hover': {
                        transform: 'scale(1.06)',
                        boxShadow: `0 0 0 4px ${vis.ring}`,
                      },
                      '&:focus-visible': {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <StepIcon sx={{ fontSize: 16 }} />
                  </Box>
                  {idx < traceSteps.length - 1 && (
                    <Box
                      sx={{
                        width: 2,
                        flexGrow: 1,
                        minHeight: 16,
                        bgcolor: 'divider',
                        my: 0.35,
                        borderRadius: 1,
                      }}
                    />
                  )}
                </Box>

                {/* Clickable Row Card */}
                <Box
                  component="button"
                  type="button"
                  onClick={() => handleSelectNode(idx)}
                  sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    mb: idx < traceSteps.length - 1 ? 1 : 0,
                    px: 1.25,
                    py: 0.75,
                    borderRadius: '10px',
                    border: '1px solid',
                    borderColor: isSelected ? vis.color : 'divider',
                    bgcolor: (theme) =>
                      isSelected
                        ? vis.bg
                        : theme.palette.mode === 'dark'
                        ? 'rgba(30, 41, 59, 0.35)'
                        : '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 150ms ease',
                    '&:hover': {
                      borderColor: vis.color,
                    },
                  }}
                >
                  <Box sx={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, fontFamily: MONO_FONT }}>
                      {vis.label}
                    </Typography>
                    {step?.phase && (
                      <Chip
                        size="small"
                        label={step.phase}
                        sx={{ height: 18, fontSize: '0.67rem', fontFamily: MONO_FONT }}
                      />
                    )}
                    {summary && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: '0.7rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 260,
                        }}
                      >
                        {summary}
                      </Typography>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                    {duration && (
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: '0.7rem',
                          color: 'text.secondary',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {duration}
                      </Typography>
                    )}
                    <ChevronRightIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Collapse>

      {/* Right Slide-Out Step Detail Panel */}
      <Drawer
        anchor="right"
        open={drawerOpen && Boolean(activeStep)}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 460 },
            p: 2.5,
            bgcolor: 'background.paper',
          },
        }}
      >
        {activeStep && activeVisual && (
          <Box data-testid="trace-step-detail" sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: activeVisual.color,
                    boxShadow: `0 0 0 3px ${activeVisual.bg}`,
                  }}
                />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, fontFamily: MONO_FONT }}>
                  {activeVisual.label}
                </Typography>
                {activeStep.phase && (
                  <Chip
                    size="small"
                    label={activeStep.phase}
                    sx={{ height: 20, fontSize: '0.7rem', fontFamily: MONO_FONT }}
                  />
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Button
                  size="small"
                  variant={showRawJson ? 'contained' : 'outlined'}
                  onClick={() => setShowRawJson((v) => !v)}
                  sx={{ py: 0.25, px: 1, fontSize: '0.72rem', minWidth: 'auto', borderColor: 'divider' }}
                >
                  {showRawJson ? 'Structured' : 'Raw JSON'}
                </Button>
                <IconButton onClick={() => setDrawerOpen(false)} size="small" aria-label="Close trace detail">
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
              {activeStep.model && (
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`model: ${activeStep.model}`}
                  sx={{ fontFamily: MONO_FONT, fontSize: '0.72rem' }}
                />
              )}
              {activeStep.tool && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`tool: ${activeStep.tool}`}
                  sx={{ fontFamily: MONO_FONT, fontSize: '0.72rem' }}
                />
              )}
              {typeof activeStep.duration_ms === 'number' && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`${Math.round(activeStep.duration_ms)} ms`}
                  sx={{ fontFamily: MONO_FONT, fontSize: '0.72rem', fontVariantNumeric: 'tabular-nums' }}
                />
              )}
            </Box>

            <Box sx={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
              <StructuredPayloadView label="Input" value={activeStep.input} showRaw={showRawJson} />
              <StructuredPayloadView label="Output" value={activeStep.output} showRaw={showRawJson} />

              {!activeInputText && !activeOutputText && (
                <Typography variant="body2" color="text.secondary">
                  No input/output payload recorded for this step.
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </Drawer>
    </Box>
  );
}

export default ExecutionTracePanel;
