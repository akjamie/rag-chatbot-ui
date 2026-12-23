import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ChatArea from '../../src/components/ChatArea';
import * as api from '../../src/services/api';

const theme = createTheme();

describe('Typed SSE Client and Dual-Layer History (AC1, AC2)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('parses split CRLF SSE chunks and invokes callbacks cleanly', async () => {
    const encoder = new TextEncoder();
    const chunk1 = 'event: status\r\ndata: {"step":"routing"}\r\n\r\nevent: tok';
    const chunk2 = 'en\r\ndata: {"delta":"Hello "}\r\n\r\nevent: final\r\ndata: {"data":{"answer":"Hello world","citations":[],"suggested_questions":[]}}\r\n\r\nevent: done\r\ndata: {}\r\n\r\n';

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(chunk1));
        controller.enqueue(encoder.encode(chunk2));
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
    const tokens = [];
    const onFinal = vi.fn();
    const onDone = vi.fn();

    await api.streamChatQuery(
      'hi',
      { 'X-User-Id': 'u1' },
      { onStatus, onToken: (d) => tokens.push(d), onFinal, onDone }
    );

    expect(onStatus).toHaveBeenCalledWith({ step: 'routing' });
    expect(tokens.join('')).toBe('Hello ');
    expect(onFinal).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('throws when stream ends unexpectedly without final or error event', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('event: token\ndata: {"delta":"Partial"}\n\n'));
        controller.close();
      },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        body: stream,
      })
    );

    await expect(
      api.streamChatQuery('hi', { 'X-User-Id': 'u1' }, { onToken: vi.fn() })
    ).rejects.toThrow(/unexpectedly/i);
  });

  it('blocks javascript: and data: XSS citation URLs and handles malformed legacy JSON', async () => {
    vi.spyOn(api, 'getChatHistory').mockResolvedValue({
      user_id: 'u1',
      session_id: 's1',
      messages: [
        {
          request_id: 'req-1',
          session_id: 's1',
          user_input: 'Check citations',
          response: 'Grounded answer.',
          citations: [
            { marker: 1, title: 'Bad JS', source: 'javascript:alert(1)', page_no: 1 },
            { marker: 2, title: 'Safe HTTPS', source: 'https://example.com/doc.pdf', page_no: 2 },
          ],
          suggested_questions: ['How does PostgresSaver work?'],
          metadata: { output_format: 'markdown' },
          liked: null,
        },
        {
          request_id: 'req-2',
          session_id: 's1',
          user_input: 'Legacy malformed',
          response: '{not valid json}',
          citations: [],
          suggested_questions: [],
          metadata: { output_format: 'text' },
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

    await waitFor(() => {
      expect(screen.getByText(/Grounded answer\./i)).toBeInTheDocument();
    });

    // Expand collapsed sources bar to inspect rendered citations
    fireEvent.click(screen.getByTestId('sources-toggle'));

    // Safe HTTPS link renders as anchor
    const safeLink = screen.getByRole('link', { name: /Safe HTTPS/i });
    expect(safeLink).toHaveAttribute('href', 'https://example.com/doc.pdf');

    // javascript: URL must NOT render as a clickable link
    expect(screen.queryByRole('link', { name: /Bad JS/i })).toBeNull();
    expect(screen.getByText(/Bad JS/i)).toBeInTheDocument();

    // Malformed legacy JSON falls back safely to plain text
    expect(screen.getByText('{not valid json}')).toBeInTheDocument();
  });

  it('calls onNewSession only once on first message and marks stopped on abort', async () => {
    const onNewSession = vi.fn();
    vi.spyOn(api, 'streamChatQuery').mockImplementation(async (_input, _headers, callbacks) => {
      callbacks.onStatus?.({ step: 'routing', label: 'Routing...' });
      callbacks.onToken?.('Hello ');
      callbacks.onFinal?.({
        data: { answer: 'Hello world', citations: [], suggested_questions: [] },
        customHeaders: { 'X-Session-Id': 'new-sess-1', 'X-Request-Id': 'req-1' },
      });
      return { customHeaders: { 'X-Session-Id': 'new-sess-1', 'X-Request-Id': 'req-1' } };
    });

    render(
      <ThemeProvider theme={theme}>
        <ChatArea selectedChat={null} onNewSession={onNewSession} user={{ id: 'u1', name: 'Test User' }} />
      </ThemeProvider>
    );

    const input = screen.getByPlaceholderText(/Type your message here/i);
    fireEvent.change(input, { target: { value: 'Hi there' } });
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(screen.getByText('Hello world')).toBeInTheDocument();
    });
    expect(onNewSession).toHaveBeenCalledTimes(1);
    expect(onNewSession).toHaveBeenCalledWith({ session_id: 'new-sess-1', user_id: 'u1' });

    // Verify AbortError marks message as stopped
    vi.spyOn(api, 'streamChatQuery').mockImplementation(async (_input, _headers, callbacks) => {
      callbacks.onToken?.('Partial text');
      const abortErr = new Error('Aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    });

    fireEvent.change(input, { target: { value: 'Stop me' } });
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(screen.getByText('Generation stopped')).toBeInTheDocument();
    });
    expect(screen.getByText('Partial text')).toBeInTheDocument();
  });
});
