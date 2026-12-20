import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ThinkingIndicator from '../ThinkingIndicator';
import StreamErrorCard from '../StreamErrorCard';
import ExecutionTracePanel from '../ExecutionTracePanel';
import { streamChatQuery } from '../../services/api';
import { getInitialDebugMode, setStoredDebugMode } from '../../utils/debugMode';

function createSseFetchMock(ssePayload) {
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
  return fetchMock;
}

describe('Modernized Streaming Status, Error Card & Execution Trace (AC1-AC5)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1: ThinkingIndicator strips trailing ASCII and Unicode ellipses without double ellipsis', () => {
    const { rerender } = render(<ThinkingIndicator statusLabel="Searching knowledge sources..." />);
    expect(screen.getByText('Searching knowledge sources')).toBeInTheDocument();
    expect(screen.queryByText(/\.\.\./)).not.toBeInTheDocument();

    rerender(<ThinkingIndicator statusLabel="Generating answer…" />);
    expect(screen.getByText('Generating answer')).toBeInTheDocument();
    expect(screen.queryByText(/…/)).not.toBeInTheDocument();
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

  it('AC3: streamChatQuery sends debug: true and invokes onTrace for event: trace frames', async () => {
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

    const fetchMock = createSseFetchMock(ssePayload);

    const onTrace = vi.fn();
    await streamChatQuery('hello', {}, { onTrace }, undefined, { debug: true });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({ user_input: 'hello', debug: true });
    expect(onTrace).toHaveBeenCalledWith(traceFrame);
  });

  it('AC5: streamChatQuery sends debug: false when debug is disabled', async () => {
    const ssePayload =
      `event: final\ndata: ${JSON.stringify({ data: { answer: 'ok' } })}\n\n` +
      `event: done\ndata: {}\n\n`;

    const fetchMock = createSseFetchMock(ssePayload);

    await streamChatQuery('hello', {}, {}, undefined, { debug: false });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({ user_input: 'hello', debug: false });
  });

  it('AC4 & AC5: ExecutionTracePanel hides when disabled and expands on click to show LLM/tool/timings/I/O', () => {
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
    expect(screen.queryByText(/gemini-4-hydrogen/)).toBeNull();
    expect(screen.getByText(/· 2 steps · document_retriever/)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('execution-trace-toggle'));
    expect(screen.getByTestId('trace-node-flow')).toBeInTheDocument();
    expect(screen.getByText(/DOMAIN_QUERY/)).toBeInTheDocument();

    // Click second circle node ("小圈圈") to inspect retriever step details
    fireEvent.click(screen.getByTestId('trace-node-circle-1'));
    expect(screen.getAllByText(/document_retriever/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/85 ms/).length).toBeGreaterThan(0);
    expect(screen.getByTestId('trace-step-detail')).toHaveTextContent('count');
    expect(screen.getByTestId('trace-step-detail')).toHaveTextContent('2');
    fireEvent.click(screen.getByRole('button', { name: /raw json/i }));
    expect(screen.getByTestId('trace-step-detail')).toHaveTextContent('"count": 2');
  });

  it('AC4: ExecutionTracePanel auto-expands on initial mount when any step has phase === "error"', () => {
    const errorSteps = [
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

    render(<ExecutionTracePanel traceSteps={errorSteps} debugMode={true} />);
    expect(screen.getByText(/RuntimeError/)).toBeInTheDocument();
  });

  it('persists Debug Mode preference in localStorage', () => {
    setStoredDebugMode(false);
    expect(localStorage.getItem('rag_debug_mode')).toBe('false');
    expect(getInitialDebugMode()).toBe(false);

    setStoredDebugMode(true);
    expect(localStorage.getItem('rag_debug_mode')).toBe('true');
    expect(getInitialDebugMode()).toBe(true);
  });
});
