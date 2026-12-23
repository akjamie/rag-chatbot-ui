import React, { Children, isValidElement, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Box, Button, Chip, Typography } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MONO_FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

class MarkdownErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {this.props.fallbackText}
        </Typography>
      );
    }
    return this.props.children;
  }
}

function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <Button
      size="small"
      onClick={handleCopy}
      startIcon={copied ? <CheckIcon sx={{ fontSize: 13 }} /> : <ContentCopyIcon sx={{ fontSize: 13 }} />}
      sx={{
        py: 0.15,
        px: 0.75,
        minWidth: 'auto',
        fontSize: '0.7rem',
        color: copied ? 'primary.main' : 'text.secondary',
      }}
    >
      {copied ? 'Copied' : label}
    </Button>
  );
}

function MermaidDiagram({ code, isStreaming }) {
  const reactId = useId().replace(/:/g, '');
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (isStreaming || !code.trim()) {
      setSvg('');
      setFailed(false);
      return;
    }

    (async () => {
      try {
        const mermaidMod = await import('mermaid');
        const mermaid = mermaidMod.default || mermaidMod;
        mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' });
        const { svg: rendered } = await mermaid.render(`mmd_${reactId}`, code.trim());
        if (!cancelled) {
          setSvg(rendered);
          setFailed(false);
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code, isStreaming, reactId]);

  if (svg && !failed) {
    return (
      <Box
        sx={{
          my: 1.5,
          p: 1.5,
          borderRadius: '10px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          overflowX: 'auto',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Chip size="small" label="mermaid" variant="outlined" sx={{ height: 20, fontSize: '0.68rem', fontFamily: MONO_FONT }} />
          <CopyButton text={code} label="Copy source" />
        </Box>
        <Box dangerouslySetInnerHTML={{ __html: svg }} sx={{ '& svg': { maxWidth: '100%', height: 'auto' } }} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        my: 1.25,
        borderRadius: '10px',
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#F8FAFC'),
      }}
    >
      <Box sx={{ px: 1.25, py: 0.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Chip size="small" label={isStreaming ? 'mermaid (streaming...)' : 'mermaid'} variant="outlined" sx={{ height: 20, fontSize: '0.68rem', fontFamily: MONO_FONT }} />
        <CopyButton text={code} />
      </Box>
      <Box component="pre" sx={{ m: 0, p: 1.5, fontFamily: MONO_FONT, fontSize: '0.8rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
        {code}
      </Box>
    </Box>
  );
}

const INLINE_CITATION_RE = /\[(\d+(?:\s*,\s*\d+)*)\]/g;

function normalizeCitationLookup(citations) {
  const map = new Map();
  if (!Array.isArray(citations)) return map;
  citations.forEach((cit, idx) => {
    const isObj = cit && typeof cit === 'object';
    const marker = Number(isObj && cit.marker != null ? cit.marker : idx + 1);
    const normalized = isObj
      ? { ...cit, marker }
      : { marker, title: String(cit || ''), source: String(cit || '') };
    if (Number.isFinite(marker)) {
      map.set(marker, normalized);
    }
  });
  return map;
}

function renderInlineCitations(children, citationMap, onSelectCitation) {
  if (!onSelectCitation || citationMap.size === 0) return children;
  return Children.map(children, (child) => {
    if (typeof child !== 'string') {
      return isValidElement(child) ? child : child;
    }
    const parts = [];
    let lastIndex = 0;
    INLINE_CITATION_RE.lastIndex = 0;
    let match;
    while ((match = INLINE_CITATION_RE.exec(child)) !== null) {
      if (match.index > lastIndex) {
        parts.push(child.slice(lastIndex, match.index));
      }
      const nums = match[1]
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => Number.isFinite(n));
      const anyMatched = nums.some((n) => citationMap.has(n));
      if (!anyMatched) {
        parts.push(match[0]);
      } else {
        nums.forEach((num, idx) => {
          const cit = citationMap.get(num);
          if (!cit) {
            parts.push(`[${num}]`);
            return;
          }
          const tooltipTitle = cit.title || cit.source || `Source ${num}`;
          parts.push(
            <Box
              key={`cit-${match.index}-${num}-${idx}`}
              component="button"
              type="button"
              title={tooltipTitle}
              data-testid={`inline-citation-${num}`}
              aria-label={`View source ${num}: ${tooltipTitle}`}
              onClick={() => onSelectCitation(cit)}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 18,
                height: 18,
                px: 0.45,
                mx: '1px',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '5px',
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(20, 184, 166, 0.16)'
                    : 'rgba(14, 124, 102, 0.08)',
                color: 'primary.main',
                fontSize: '0.68rem',
                fontWeight: 700,
                lineHeight: 1,
                verticalAlign: 'super',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'all 120ms ease',
                '&:hover': {
                  bgcolor: 'primary.main',
                  color: '#fff',
                  borderColor: 'primary.main',
                },
              }}
            >
              {num}
            </Box>
          );
        });
      }
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex === 0) return child;
    if (lastIndex < child.length) {
      parts.push(child.slice(lastIndex));
    }
    return parts;
  });
}

function RichMessageContent({ content = '', isStreaming = false, citations = [], onSelectCitation = null }) {
  const citationMap = useMemo(() => normalizeCitationLookup(citations), [citations]);
  const isStreamingRef = useRef(isStreaming);
  isStreamingRef.current = isStreaming;

  // Memoize markdown component overrides so streaming state transitions
  // (e.g. isStreaming true -> false) never unmount/remount inline citation buttons.
  const components = useMemo(
    () => ({
      p({ children }) {
        return <p>{renderInlineCitations(children, citationMap, onSelectCitation)}</p>;
      },
      li({ children }) {
        return <li>{renderInlineCitations(children, citationMap, onSelectCitation)}</li>;
      },
      td({ children }) {
        return <td>{renderInlineCitations(children, citationMap, onSelectCitation)}</td>;
      },
      code({ className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || '');
        const lang = match ? match[1].toLowerCase() : '';
        const raw = String(children || '').replace(/\n$/, '');
        const isBlock = Boolean(match) || raw.includes('\n');

        if (!isBlock) {
          return (
            <code className={className} {...props}>
              {children}
            </code>
          );
        }

        if (lang === 'mermaid') {
          return <MermaidDiagram code={raw} isStreaming={isStreamingRef.current} />;
        }

        return (
          <Box
            sx={{
              my: 1.25,
              borderRadius: '10px',
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#0b1120' : '#F8FAFC'),
            }}
          >
            <Box
              sx={{
                px: 1.25,
                py: 0.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'rgba(30, 41, 59, 0.5)' : '#F1F5F9'),
              }}
            >
              <Typography variant="caption" sx={{ fontFamily: MONO_FONT, fontWeight: 600, color: 'text.secondary', fontSize: '0.72rem' }}>
                {lang || 'code'}
              </Typography>
              <CopyButton text={raw} />
            </Box>
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 1.5,
                fontFamily: MONO_FONT,
                fontSize: '0.82rem',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowX: 'auto',
              }}
            >
              <code>{raw}</code>
            </Box>
          </Box>
        );
      },
      pre({ children }) {
        return <>{children}</>;
      },
      table({ children }) {
        return (
          <Box sx={{ my: 1.5, overflowX: 'auto', borderRadius: '8px', border: '1px solid', borderColor: 'divider' }}>
            <table>{children}</table>
          </Box>
        );
      },
    }),
    [citationMap, onSelectCitation]
  );

  return (
    <MarkdownErrorBoundary fallbackText={content}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </MarkdownErrorBoundary>
  );
}

export default RichMessageContent;
