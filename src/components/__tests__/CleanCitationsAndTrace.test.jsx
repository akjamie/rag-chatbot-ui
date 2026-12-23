import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExecutionPathPill from '../ExecutionPathPill';
import EvidenceDrawer from '../EvidenceDrawer';
import RichMessageContent from '../RichMessageContent';
import ChatArea from '../ChatArea';
import * as api from '../../services/api';
import { getSafeCitationUrl, resolveCitationHref } from '../../utils/citations';
import { setStoredDebugMode } from '../../utils/debugMode';

describe('Clean Citations, ExecutionPathPill, and EvidenceDrawer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1: ExecutionPathPill renders summary, toggles aria-expanded, and handles confidence=0', () => {
    const { container, rerender } = render(
      <ExecutionPathPill traceSummary={null} confidence={0} />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <ExecutionPathPill
        traceSummary={{ engine: 'langgraph', nodes: [], doc_count: 1 }}
        confidence={0}
      />
    );
    expect(screen.getByText(/langgraph · 1 source · 0% confidence/i)).toBeTruthy();

    rerender(
      <ExecutionPathPill
        traceSummary={{ engine: 'langgraph', nodes: ['retrieve', 'generate', 'postprocess'], doc_count: 2 }}
        confidence={0.91}
      />
    );

    const toggle = screen.getByRole('button', { name: /toggle execution path/i });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText(/retrieve → generate → postprocess/i)).toBeTruthy();
  });

  it('AC2: EvidenceDrawer displays metadata and rejects javascript:/data: XSS URLs', () => {
    expect(getSafeCitationUrl('javascript:alert(1)')).toBeNull();
    expect(getSafeCitationUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(resolveCitationHref({ url: 'https://example.com/a.pdf', source: 'https://example.com/b.pdf' })).toBe(
      'https://example.com/a.pdf'
    );

    const { rerender } = render(
      <EvidenceDrawer
        open={true}
        onClose={vi.fn()}
        citation={{
          marker: 1,
          title: 'rag_architecture.pdf',
          heading_path: 'Chapter 3 > Hybrid Search',
          page_no: 14,
          snippet: 'BGE-M3 produces dense and sparse vectors fused via RRF.',
          last_validated: '2026-12-01',
          sensitivity: 'internal',
          url: 'javascript:alert(1)',
        }}
      />
    );

    expect(screen.getByText('rag_architecture.pdf')).toBeTruthy();
    expect(screen.getByText('Chapter 3 > Hybrid Search')).toBeTruthy();
    expect(screen.getByText('Page 14')).toBeTruthy();
    expect(screen.getByText(/BGE-M3 produces dense and sparse vectors/i)).toBeTruthy();
    expect(screen.getByText('internal')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /open original source/i })).toBeNull();

    rerender(
      <EvidenceDrawer
        open={true}
        onClose={vi.fn()}
        citation={{
          marker: 1,
          title: 'Tavily Web Result',
          source: 'https://example.com/doc.pdf',
          source_type: 'web',
        }}
      />
    );
    const urlLink = screen.getByTestId('evidence-source-url');
    expect(urlLink.getAttribute('href')).toBe('https://example.com/doc.pdf');
    const link = screen.getByRole('link', { name: /open original source/i });
    expect(link.getAttribute('href')).toBe('https://example.com/doc.pdf');
  });

  it('AC3: ChatArea preserves trace/refusal via SSE onFinal, caps suggested questions to 2, collapses sources, and opens EvidenceDrawer', async () => {
    setStoredDebugMode(true);
    vi.spyOn(api, 'streamChatQuery').mockImplementation(async (_q, _headers, callbacks) => {
      callbacks.onStatus?.({ step: 'generating', label: 'Generating...' });
      callbacks.onToken?.('Streamed answer ');
      callbacks.onFinal?.({
        data: {
          answer: 'Streamed answer [1].',
          citations: [
            {
              marker: 1,
              doc_id: 'd-sse',
              title: 'sse.pdf',
              heading_path: 'Streaming',
              page_no: 2,
              snippet: 'SSE final payload preserves trace and refusal.',
            },
          ],
          suggested_questions: ['Q1?', 'Q2?', 'Q3?', 'Q4?'],
          metadata: {
            trace_summary: { engine: 'langgraph', nodes: ['retrieve', 'generate'], doc_count: 1 },
            confidence: 0.94,
            refusal: {
              code: 'INSUFFICIENT_EVIDENCE',
              reason: 'Insufficient verified evidence in Tier 1 sources.',
            },
          },
        },
        request_id: 'req-sse-1',
        session_id: 'sess-sse-1',
      });
      callbacks.onDone?.({});
      return { customHeaders: { 'X-Session-Id': 'sess-sse-1' } };
    });

    render(
      <ChatArea
        selectedChat={null}
        onNewSession={vi.fn()}
        user={{ id: 'u-1', name: 'Jamie' }}
      />
    );

    const input = screen.getByPlaceholderText(/type your message here/i);
    fireEvent.change(input, { target: { value: 'Test SSE trace' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    await waitFor(() => {
      expect(screen.getByText('INSUFFICIENT_EVIDENCE')).toBeTruthy();
      expect(screen.getByText('Insufficient verified evidence in Tier 1 sources.')).toBeTruthy();
      expect(screen.getByText(/langgraph · 1 source · 94% confidence/i)).toBeTruthy();
    });

    expect(screen.getByText('Q1?')).toBeTruthy();
    expect(screen.getByText('Q2?')).toBeTruthy();
    expect(screen.queryByText('Q3?')).toBeNull();
    expect(screen.queryByText('Q4?')).toBeNull();

    // Sources default to collapsed single pill ("View 1 source")
    const sourcesToggle = screen.getByTestId('sources-toggle');
    expect(sourcesToggle.getAttribute('aria-expanded')).toBe('false');
    expect(sourcesToggle.textContent).toMatch(/view 1 source/i);
    fireEvent.click(sourcesToggle);
    expect(sourcesToggle.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(screen.getByText(/\[1\] sse\.pdf · p\.2/i));
    await waitFor(() => {
      expect(screen.getByText('SSE final payload preserves trace and refusal.')).toBeTruthy();
    });
  });

  it('AC5: Inline [1] citation marker in RichMessageContent opens EvidenceDrawer directly', async () => {
    const onSelect = vi.fn();
    const { unmount } = render(
      <RichMessageContent
        content="Hybrid search combines dense and sparse vectors [1]."
        citations={[
          {
            marker: 1,
            doc_id: 'd-inline',
            title: 'inline_source.pdf',
            page_no: 4,
            snippet: 'Dense + sparse RRF fusion evidence snippet.',
          },
        ]}
        onSelectCitation={onSelect}
      />
    );
    fireEvent.click(screen.getByTestId('inline-citation-1'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].title).toBe('inline_source.pdf');
    unmount();

    setStoredDebugMode(false);
    vi.spyOn(api, 'streamChatQuery').mockImplementation(async (_q, _headers, callbacks) => {
      callbacks.onFinal?.({
        data: {
          answer: 'Hybrid search combines dense and sparse vectors [1].',
          citations: [
            {
              marker: 1,
              doc_id: 'd-inline',
              title: 'inline_source.pdf',
              page_no: 4,
              snippet: 'Dense + sparse RRF fusion evidence snippet.',
            },
          ],
          suggested_questions: [],
        },
        customHeaders: { 'X-Session-Id': 'sess-inline', 'X-Request-Id': 'req-inline' },
      });
      return { customHeaders: { 'X-Session-Id': 'sess-inline' } };
    });

    render(
      <ChatArea
        selectedChat={null}
        onNewSession={vi.fn()}
        user={{ id: 'u-1', name: 'Jamie' }}
      />
    );

    const input = screen.getByPlaceholderText(/type your message here/i);
    fireEvent.change(input, { target: { value: 'How does hybrid search work?' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    const inlineCit = await screen.findByTestId('inline-citation-1');
    fireEvent.click(inlineCit);
    await waitFor(() => {
      expect(screen.getByTestId('evidence-snippet-body')).toHaveTextContent(
        'Dense + sparse RRF fusion evidence snippet.'
      );
    });
  });

  it('AC4: EvidenceDrawer dynamically renders HTML (sanitized), Markdown, and JSON with Rendered/Raw toggle', () => {
    const { rerender } = render(
      <EvidenceDrawer
        open={true}
        onClose={vi.fn()}
        citation={{
          marker: 1,
          title: 'confluence_page.html',
          source_type: 'confluence',
          snippet:
            '<h2>Architecture</h2><p>Uses <strong>BGE-M3</strong></p><script>window.__xss=1</script><img src="x" onerror="alert(1)" />',
        }}
      />
    );

    expect(screen.getByTestId('evidence-format-badge').textContent).toBe('HTML');
    const htmlBox = screen.getByTestId('evidence-html-rendered');
    expect(htmlBox.innerHTML).toContain('<h2>Architecture</h2>');
    expect(htmlBox.innerHTML).toContain('<strong>BGE-M3</strong>');
    expect(htmlBox.innerHTML).not.toContain('<script>');
    expect(htmlBox.innerHTML).not.toContain('onerror');

    // Toggle to Raw view
    fireEvent.click(screen.getByRole('button', { name: 'Raw' }));
    expect(screen.getByTestId('evidence-snippet-body').textContent).toContain('<h2>Architecture</h2>');

    // Switch to Markdown citation -> resets to Rendered and renders Markdown
    rerender(
      <EvidenceDrawer
        open={true}
        onClose={vi.fn()}
        citation={{
          marker: 2,
          title: 'notes.md',
          snippet: '# Heading One\n\nUses **BAAI/bge-m3** and `rag_docs_bge_m3`.',
        }}
      />
    );
    expect(screen.getByTestId('evidence-format-badge').textContent).toBe('Markdown');
    expect(screen.getByTestId('evidence-markdown-rendered')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Heading One' })).toBeTruthy();

    // Switch to JSON citation
    rerender(
      <EvidenceDrawer
        open={true}
        onClose={vi.fn()}
        citation={{
          marker: 3,
          title: 'config.json',
          snippet: '{"model":"qwen3.8-flash","top_k":5}',
        }}
      />
    );
    expect(screen.getByTestId('evidence-format-badge').textContent).toBe('JSON');
    expect(screen.getByTestId('evidence-json-rendered').textContent).toContain('"model": "qwen3.8-flash"');
  });
});
