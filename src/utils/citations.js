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
