import { useState, useEffect } from 'react';
import { Box, Chip, Collapse, Tooltip, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TerminalIcon from '@mui/icons-material/Terminal';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import ScheduleIcon from '@mui/icons-material/Schedule';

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

function getNodeVisual(step) {
  const isError = step?.phase === 'error' || step?.node === 'error';
  if (isError) {
    return {
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.14)',
      ring: 'rgba(239, 68, 68, 0.35)',
      Icon: ErrorOutlineIcon,
      label: step?.node || 'error',
    };
  }
  const node = (step?.node || '').toLowerCase();
  if (node.includes('router')) {
    return {
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.14)',
      ring: 'rgba(59, 130, 246, 0.35)',
      Icon: AltRouteIcon,
      label: step.node,
    };
  }
  if (node.includes('retriev') || step?.tool) {
    return {
      color: '#14b8a6',
      bg: 'rgba(20, 184, 166, 0.14)',
      ring: 'rgba(20, 184, 166, 0.35)',
      Icon: ManageSearchIcon,
      label: step?.tool || step.node,
    };
  }
  if (node.includes('llm') || step?.model) {
    return {
      color: '#8b5cf6',
      bg: 'rgba(139, 92, 246, 0.14)',
      ring: 'rgba(139, 92, 246, 0.35)',
      Icon: AutoAwesomeIcon,
      label: step.node || 'llm',
    };
  }
  return {
    color: '#64748b',
    bg: 'rgba(100, 116, 139, 0.14)',
    ring: 'rgba(100, 116, 139, 0.35)',
    Icon: RadioButtonCheckedIcon,
    label: step?.node || 'step',
  };
}

function ExecutionTracePanel({ traceSteps = [], debugMode = false }) {
  const hasError = traceSteps.some((s) => s?.phase === 'error' || s?.node === 'error');
  const [expanded, setExpanded] = useState(hasError);

  const defaultSelectedIndex = (() => {
    const errIdx = traceSteps.findIndex((s) => s?.phase === 'error' || s?.node === 'error');
    if (errIdx >= 0) return errIdx;
    const endIdx = traceSteps.findIndex((s) => s?.phase === 'end');
    return endIdx >= 0 ? endIdx : 0;
  })();

  const [selectedIndex, setSelectedIndex] = useState(defaultSelectedIndex);

  useEffect(() => {
    if (hasError) {
      setExpanded(true);
    }
  }, [hasError]);

  useEffect(() => {
    setSelectedIndex(defaultSelectedIndex);
  }, [defaultSelectedIndex, traceSteps.length]);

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

  const activeStep = traceSteps[selectedIndex] || traceSteps[0];
  const activeInputText = formatPayload(activeStep?.input);
  const activeOutputText = formatPayload(activeStep?.output);
  const activeVisual = getNodeVisual(activeStep);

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

          {/* Mini Circle Flow Preview in Header */}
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
                    <Box sx={{ width: 8, height: 1.5, bgcolor: 'divider', borderRadius: 1 }} />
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

      {/* Interactive Node Flow ("小圈圈走势图") + Selected Step Detail */}
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Box
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            px: 1.75,
            py: 1.75,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.75,
          }}
        >
          {/* Horizontal Circle Flow */}
          <Box
            data-testid="trace-node-flow"
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              overflowX: 'auto',
              pb: 0.5,
              gap: 0,
            }}
          >
            {traceSteps.map((step, idx) => {
              const vis = getNodeVisual(step);
              const StepIcon = vis.Icon;
              const isSelected = idx === selectedIndex;
              const duration =
                typeof step?.duration_ms === 'number' && step.phase !== 'start'
                  ? `${Math.round(step.duration_ms)} ms`
                  : step?.phase || '';

              return (
                <Box
                  key={`${step?.node || 'step'}-${idx}`}
                  sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      minWidth: 74,
                    }}
                  >
                    <Tooltip title={`${vis.label} (${step?.phase || 'step'}) — Click for details`}>
                      <Box
                        component="button"
                        type="button"
                        data-testid={`trace-node-circle-${idx}`}
                        aria-pressed={isSelected}
                        aria-label={`Step ${idx + 1}: ${vis.label}`}
                        onClick={() => setSelectedIndex(idx)}
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          border: '2px solid',
                          borderColor: vis.color,
                          bgcolor: isSelected ? vis.color : vis.bg,
                          color: isSelected ? '#ffffff' : vis.color,
                          display: 'grid',
                          placeItems: 'center',
                          cursor: 'pointer',
                          transition: 'all 160ms ease',
                          boxShadow: isSelected ? `0 0 0 4px ${vis.ring}` : 'none',
                          '&:hover': {
                            transform: 'translateY(-1px)',
                            boxShadow: `0 0 0 4px ${vis.ring}`,
                          },
                          '&:focus-visible': {
                            outline: '2px solid',
                            outlineColor: 'primary.main',
                            outlineOffset: 2,
                          },
                        }}
                      >
                        <StepIcon sx={{ fontSize: 18 }} />
                      </Box>
                    </Tooltip>
                    <Typography
                      variant="caption"
                      sx={{
                        mt: 0.65,
                        fontWeight: isSelected ? 700 : 600,
                        fontSize: '0.72rem',
                        color: isSelected ? 'text.primary' : 'text.secondary',
                        maxWidth: 88,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {vis.label}
                    </Typography>
                    {duration && (
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: '0.66rem',
                          color: 'text.secondary',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {duration}
                      </Typography>
                    )}
                  </Box>

                  {idx < traceSteps.length - 1 && (
                    <Box
                      sx={{
                        width: 28,
                        height: 2,
                        bgcolor: 'divider',
                        borderRadius: 1,
                        mt: -3.25,
                        position: 'relative',
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          right: -1,
                          top: -3,
                          width: 0,
                          height: 0,
                          borderTop: '4px solid transparent',
                          borderBottom: '4px solid transparent',
                          borderLeft: '5px solid',
                          borderLeftColor: 'text.disabled',
                        },
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>

          {/* Selected Step Detail Card */}
          {activeStep && (
            <Box
              data-testid="trace-step-detail"
              sx={{
                p: 1.5,
                borderRadius: '10px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.45)' : '#F8FAFC',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                  mb: activeInputText || activeOutputText ? 1 : 0,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: activeVisual.color,
                    }}
                  />
                  <Typography variant="caption" sx={{ fontWeight: 700, fontFamily: MONO_FONT }}>
                    {activeStep.node}
                  </Typography>
                  {activeStep.phase && (
                    <Chip
                      size="small"
                      label={activeStep.phase}
                      sx={{ height: 18, fontSize: '0.68rem', fontFamily: MONO_FONT }}
                    />
                  )}
                  {activeStep.tool && (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`tool: ${activeStep.tool}`}
                      sx={{ height: 18, fontSize: '0.68rem', fontFamily: MONO_FONT }}
                    />
                  )}
                  {activeStep.model && (
                    <Chip
                      size="small"
                      color="primary"
                      variant="outlined"
                      label={activeStep.model}
                      sx={{ height: 18, fontSize: '0.68rem', fontFamily: MONO_FONT }}
                    />
                  )}
                </Box>

                {typeof activeStep.duration_ms === 'number' && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: MONO_FONT,
                      fontSize: '0.72rem',
                      color: 'text.secondary',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {Math.round(activeStep.duration_ms)} ms
                  </Typography>
                )}
              </Box>

              {activeInputText && (
                <Box sx={{ mt: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.35 }}
                  >
                    Input
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 1,
                      borderRadius: '8px',
                      bgcolor: (theme) =>
                        theme.palette.mode === 'dark' ? 'rgba(2, 6, 23, 0.7)' : '#FFFFFF',
                      border: '1px solid',
                      borderColor: 'divider',
                      fontFamily: MONO_FONT,
                      fontSize: '0.73rem',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                      wordBreak: 'break-word',
                      maxHeight: 180,
                      overflowY: 'auto',
                    }}
                  >
                    {activeInputText}
                  </Box>
                </Box>
              )}

              {activeOutputText && (
                <Box sx={{ mt: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.35 }}
                  >
                    Output
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 1,
                      borderRadius: '8px',
                      bgcolor: (theme) =>
                        theme.palette.mode === 'dark' ? 'rgba(2, 6, 23, 0.7)' : '#FFFFFF',
                      border: '1px solid',
                      borderColor: 'divider',
                      fontFamily: MONO_FONT,
                      fontSize: '0.73rem',
                      whiteSpace: 'pre-wrap',
                      overflowWrap: 'anywhere',
                      wordBreak: 'break-word',
                      maxHeight: 220,
                      overflowY: 'auto',
                    }}
                  >
                    {activeOutputText}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

export default ExecutionTracePanel;
