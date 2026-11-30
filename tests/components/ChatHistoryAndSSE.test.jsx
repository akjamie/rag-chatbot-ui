import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ChatArea from '../../src/components/ChatArea';
import * as api from '../../src/services/api';

const theme = createTheme();

describe('Typed SSE Client and Dual-Layer History (AC1, AC2)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('parses named SSE events (status, citations, token, final, done) via fetch ReadableStream', async () => {
    const encoder = new TextEncoder();
    const ssePayload = [
      'event: status\ndata: {"step":"processing","label":"Searching..."}\n\n',
      'event: citations\ndata: {"citations":[{"marker":1,"source":"doc.pdf"}]}\n\n',
      'event: token\ndata: {"delta":"Hello "}\n\n',
      'event: token\ndata: {"delta":"world"}\n\n',
      'event: final\ndata: {"data":{"answer":"Hello world","citations":[{"marker":1,"source":"doc.pdf"}],"suggested_questions":["Next?"],"metadata":{"output_format":"markdown"}},"user_input":"hi"}\n\n',
      'event: done\ndata: [DONE]\n\n',
    ].join('');

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(ssePayload));
        controller.close();
      },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ 'X-Session-Id': 's-123', 'X-Request-Id': 'r-456' }),
        body: stream,
      })
    );

    const onStatus = vi.fn();
    const onCitations = vi.fn();
    const tokens = [];
    const onFinal = vi.fn();
    const onDone = vi.fn();
    const ac = new AbortController();

    await api.streamChatQuery(
      'hi',
      { 'X-User-Id': 'u1' },
      {
        onStatus,
        onCitations,
        onToken: (d) => tokens.push(d),
        onFinal,
        onDone,
      },
      ac.signal
    );

    expect(onStatus).toHaveBeenCalledWith({ step: 'processing', label: 'Searching...' });
    expect(onCitations).toHaveBeenCalledWith([{ marker: 1, source: 'doc.pdf' }]);
    expect(tokens.join('')).toBe('Hello world');
    expect(onFinal).toHaveBeenCalledTimes(1);
    expect(onFinal.mock.calls[0][0].customHeaders['X-Session-Id']).toBe('s-123');
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('loads Dual-Layer getChatHistory messages with citations and suggestions without eval()', async () => {
    vi.spyOn(api, 'getChatHistory').mockResolvedValue({
      user_id: 'u1',
      session_id: 's1',
      messages: [
        {
          request_id: 'req-1',
          session_id: 's1',
          user_input: 'What is LangGraph?',
          response: 'LangGraph orchestrates stateful agents.',
          citations: [{ marker: 1, source: 'langgraph.md', page_no: 2 }],
          suggested_questions: ['How does PostgresSaver work?'],
          metadata: { output_format: 'markdown' },
          liked: null,
        },
      ],
    });

    render(
      <ThemeProvider theme={theme}>
        <ChatArea
          selectedChat={{ session_id: 's1', user_id: 'u1' }}
          onNewSession={vi.fn()}
          user={{ id: 'u1', name: 'Test User' }}
        />
      </ThemeProvider>
    );

    await waitFor(
      () => {
        expect(screen.getByText(/LangGraph orchestrates stateful agents/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
    expect(screen.getByText('How does PostgresSaver work?')).toBeInTheDocument();
  });
});
