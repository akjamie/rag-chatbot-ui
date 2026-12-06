import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ThinkingIndicator from '../ThinkingIndicator';
import StreamErrorCard from '../StreamErrorCard';
import ExecutionTracePanel from '../ExecutionTracePanel';
import { streamChatQuery } from '../../services/api';

describe('Modernized Streaming Status, Error Card & Execution Trace (AC1-AC5)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1: ThinkingIndicator strips trailing ellipses and never renders double ellipsis', () => {
    render(<ThinkingIndicator statusLabel="Searching knowledge sources..." />);
    expect(screen.getByText('Searching knowledge sources')).toBeInTheDocument();
    expect(screen.queryByText(/\.\.\./)).not.toBeInTheDocument();
  });

  it('AC2: StreamErrorCard renders error message and triggers onRetry', () => {
    const onRetry = vi.fn();
    render(
      <StreamErrorCard
        message="An internal error occurred while streaming the response."
        stage="retrieving"
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('An internal error occurred while streaming the response.')).toBeInTheDocument();
    expect(screen.getByText(/retrieving/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('AC3: streamChatQuery sends debug flag and invokes onTrace for event: trace frames', async () => {
    const traceFrame = {
      schema_version: 'trace.v1',
      trace_id: 't1',
      node: 'retriever',
      phase: 'end',
      model: null,
      tool: 'document_retriever',
      input: { query: 'RAG' },
      output: { hits: 3 },
      duration_ms: 42,
      request_id: 'r1',
    };
    const ssePayload =
      `event: trace\ndata: ${JSON.stringify(traceFrame)}\n\n` +
      `event: final\ndata: ${JSON.stringify({ data: { answer: 'ok' } })}\n\n` +
      `event: done\ndata: {}\n\n`;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(ssePayload));
        controller.close();
      },
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'x-session-id': 's1', 'x-request-id': 'r1' }),
      body: stream,
    });
    vi.stubGlobal('fetch', fetchMock);

    const onTrace = vi.fn();
    await streamChatQuery('hello', {}, { onTrace }, undefined, { debug: true });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({ user_input: 'hello', debug: true });
    expect(onTrace).toHaveBeenCalledWith(traceFrame);
  });

  it('AC4 & AC5: ExecutionTracePanel shows LLM/tool/timings/I/O when expanded, auto-expands on error, and hides when disabled', () => {
    const steps = [
      {
        schema_version: 'trace.v1',
        trace_id: 't1',
        node: 'router',
        phase: 'end',
        model: 'gemini-4-hydrogen',
        tool: null,
        input: { user_input: 'What is RAG?' },
        output: { route: 'DOMAIN_QUERY' },
        duration_ms: 120,
      },
      {
        schema_version: 'trace.v1',
        trace_id: 't1',
        node: 'retriever',
        phase: 'end',
        model: null,
        tool: 'document_retriever',
        input: { query: 'RAG' },
        output: { count: 2 },
        duration_ms: 85,
      },
    ];

    // AC5: Hidden when debugMode is false
    const { rerender } = render(<ExecutionTracePanel traceSteps={steps} debugMode={false} />);
    expect(screen.queryByTestId('execution-trace-panel')).not.toBeInTheDocument();

    // AC4: Collapsed by default on non-error, expands on click to show model, tool, timings, I/O
    rerender(<ExecutionTracePanel traceSteps={steps} debugMode={true} />);
    const panel = screen.getByTestId('execution-trace-panel');
    expect(panel).toBeInTheDocument();
    expect(screen.getAllByText(/gemini-4-hydrogen/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByTestId('execution-trace-toggle'));
    expect(screen.getAllByText(/document_retriever/).length).toBeGreaterThan(0);
    expect(screen.getByText(/85 ms/)).toBeInTheDocument();
    expect(screen.getByText(/DOMAIN_QUERY/)).toBeInTheDocument();

    // AC4: Auto-expands on error
    const errorSteps = [
      ...steps,
      {
        schema_version: 'trace.v1',
        trace_id: 't1',
        node: 'error',
        phase: 'error',
        model: null,
        tool: null,
        input: {},
        output: { error_type: 'RuntimeError', error_message: 'boom' },
        duration_ms: 10,
      },
    ];
    rerender(<ExecutionTracePanel traceSteps={errorSteps} debugMode={true} />);
    expect(screen.getByText(/RuntimeError/)).toBeInTheDocument();
  });
});
