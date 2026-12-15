export const getSafeCitationUrl = (raw) => {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
};

export const resolveCitationHref = (citation) => {
  if (!citation) return null;
  if (typeof citation === 'string') {
    return getSafeCitationUrl(citation);
  }
  if (typeof citation === 'object') {
    return getSafeCitationUrl(citation.url) || getSafeCitationUrl(citation.source);
  }
  return null;
};

export const extractTraceAndRefusal = (payload) => {
  const meta = payload?.metadata && typeof payload.metadata === 'object' ? payload.metadata : {};
  const trace_summary = payload?.trace_summary || meta.trace_summary || null;
  const confidence =
    typeof payload?.confidence === 'number'
      ? payload.confidence
      : typeof meta.confidence === 'number'
        ? meta.confidence
        : null;
  const refusal = payload?.refusal || meta.refusal || null;
  return { metadata: meta, trace_summary, confidence, refusal };
};

const HTML_TAG_RE =
  /<(html|body|div|p|h[1-6]|ul|ol|li|table|thead|tbody|tr|th|td|blockquote|pre|code|a|strong|em|br|hr|span|article|section)\b[^>]*>/i;
const MARKDOWN_RE =
  /(^#{1,6}\s+\S)|(\*\*[^*\n]+\*\*)|(`[^`\n]+`)|(```[\s\S]*```)|(^\|.+\|\s*$)|(^\s*[-*+]\s+\S)|(\[[^\]]+\]\([^)]+\))/m;

export const detectSourceFormat = (snippet, citation = null) => {
  const raw = typeof snippet === 'string' ? snippet : '';
  const trimmed = raw.trim();
  if (!trimmed) {
    return { format: 'text', label: 'Text', pretty: '' };
  }

  const declared = String(citation?.content_type || citation?.format || '').toLowerCase();
  if (declared.includes('json') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return { format: 'json', label: 'JSON', pretty: JSON.stringify(parsed, null, 2) };
    } catch {
      // Not valid JSON; continue auto-detection
    }
  }

  if (
    declared.includes('html') ||
    /^\s*<!doctype html/i.test(trimmed) ||
    HTML_TAG_RE.test(trimmed)
  ) {
    return { format: 'html', label: 'HTML', pretty: raw };
  }

  if (declared.includes('markdown') || MARKDOWN_RE.test(trimmed)) {
    return { format: 'markdown', label: 'Markdown', pretty: raw };
  }

  return { format: 'text', label: 'Text', pretty: raw };
};
