import { useState, useEffect } from 'react';
import { Box, Chip, Collapse, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TerminalIcon from '@mui/icons-material/Terminal';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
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

function ExecutionTracePanel({ traceSteps = [], debugMode = false }) {
  const hasError = traceSteps.some((s) => s?.phase === 'error' || s?.node === 'error');
  const [expanded, setExpanded] = useState(hasError);

  useEffect(() => {
    if (hasError) {
      setExpanded(true);
    }
  }, [hasError]);

  if (!debugMode || !Array.isArray(traceSteps) || traceSteps.length === 0) {
    return null;
  }

  const totalDurationMs = traceSteps.reduce(
    (acc, step) => (typeof step?.duration_ms === 'number' && step.phase !== 'start' ? acc + step.duration_ms : acc),
    0
  );
  const models = [...new Set(traceSteps.map((s) => s?.model).filter(Boolean))];
  const tools = [...new Set(traceSteps.map((s) => s?.tool).filter(Boolean))];

  return (
    <Box
      data-testid="execution-trace-panel"
      sx={{
        mb: 1.5,
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        borderRadius: '12px',
        border: '1px solid',
        borderColor: (theme) =>
          hasError
            ? theme.palette.mode === 'dark'
              ? 'rgba(248, 113, 113, 0.4)'
              : '#FECACA'
            : theme.palette.mode === 'dark'
            ? '#334155'
            : '#E2E8F0',
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0F172A' : '#FFFFFF'),
        overflow: 'hidden',
      }}
    >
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
          py: 1,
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
          <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: '0.02em' }}>
            Execution Trace
          </Typography>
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

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
          <ScheduleIcon sx={{ fontSize: 14 }} />
          <Typography variant="caption" sx={{ fontFamily: MONO_FONT }}>
            {totalDurationMs} ms
          </Typography>
          <ExpandMoreIcon
            sx={{
              fontSize: 18,
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 150ms ease',
            }}
          />
        </Box>
      </Box>

      <Collapse in={expanded}>
        <Box
          sx={{
            borderTop: '1px solid',
            borderColor: (theme) => (theme.palette.mode === 'dark' ? '#334155' : '#E2E8F0'),
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#1E293B' : '#F8FAFC'),
            p: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          {traceSteps.map((step, idx) => {
            const isStepError = step?.phase === 'error' || step?.node === 'error';
            const inputStr = formatPayload(step?.input);
            const outputStr = formatPayload(step?.output);

            return (
              <Box
                key={`${step?.trace_id || 'trace'}-${step?.node}-${step?.phase}-${idx}`}
                sx={{
                  p: 1.25,
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: (theme) =>
                    isStepError
                      ? theme.palette.mode === 'dark'
                        ? 'rgba(248, 113, 113, 0.4)'
                        : '#FECACA'
                      : theme.palette.mode === 'dark'
                      ? '#334155'
                      : '#E2E8F0',
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0F172A' : '#FFFFFF'),
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                    {isStepError ? (
                      <ErrorOutlineIcon sx={{ fontSize: 15, color: 'error.main' }} />
                    ) : (
                      <CheckCircleOutlineIcon sx={{ fontSize: 15, color: 'success.main' }} />
                    )}
                    <Typography variant="caption" sx={{ fontWeight: 600, fontFamily: MONO_FONT }}>
                      {step?.node || 'step'} · {step?.phase || 'end'}
                    </Typography>
                    {step?.model && (
                      <Chip
                        size="small"
                        label={`llm: ${step.model}`}
                        sx={{ height: 18, fontSize: '0.68rem', fontFamily: MONO_FONT }}
                      />
                    )}
                    {step?.tool && (
                      <Chip
                        size="small"
                        label={`tool: ${step.tool}`}
                        sx={{ height: 18, fontSize: '0.68rem', fontFamily: MONO_FONT }}
                      />
                    )}
                  </Box>
                  {typeof step?.duration_ms === 'number' && (
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO_FONT }}>
                      {step.duration_ms} ms
                    </Typography>
                  )}
                </Box>

                {(inputStr || outputStr) ? (
                  <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {inputStr && (
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO_FONT }}>
                          Input:
                        </Typography>
                        <Box
                          component="pre"
                          sx={{
                            m: 0,
                            mt: 0.25,
                            p: 1,
                            borderRadius: '6px',
                            bgcolor: (theme) =>
                              theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#F1F5F9',
                            fontFamily: MONO_FONT,
                            fontSize: '0.72rem',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            overflowX: 'auto',
                            maxWidth: '100%',
                          }}
                        >
                          {inputStr}
                        </Box>
                      </Box>
                    )}
                    {outputStr && (
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO_FONT }}>
                          Output:
                        </Typography>
                        <Box
                          component="pre"
                          sx={{
                            m: 0,
                            mt: 0.25,
                            p: 1,
                            borderRadius: '6px',
                            bgcolor: (theme) =>
                              theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#F1F5F9',
                            fontFamily: MONO_FONT,
                            fontSize: '0.72rem',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            overflowX: 'auto',
                            maxWidth: '100%',
                          }}
                        >
                          {outputStr}
                        </Box>
                      </Box>
                    )}
                  </Box>
                ) : (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    No tool inputs/outputs recorded
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>
      </Collapse>
    </Box>
  );
}

export default ExecutionTracePanel;
