import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ExecutionTracePanel from '../ExecutionTracePanel';
import RichMessageContent from '../RichMessageContent';
import ChatArea from '../ChatArea';
import * as api from '../../services/api';

describe('Chat UX Enhancements: Trace Lifecycle, Draft-Safe Freeze, Multi-Format (AC1-AC3)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1: ExecutionTracePanel auto-expands during isStreaming=true and auto-collapses on final', () => {
    const steps = [
      { schema_version: 'trace.v1', node: 'router', phase: 'end', model: 'laya-system1', duration_ms: 42 },
      { schema_version: 'trace.v1', node: 'retriever', phase: 'start', tool: 'document_retriever' },
    ];

    const { rerender } = render(
      <ExecutionTracePanel traceSteps={steps} debugMode={true} isStreaming={true} />
    );

    const toggle = screen.getByTestId('execution-trace-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    rerender(<ExecutionTracePanel traceSteps={steps} debugMode={true} isStreaming={false} />);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('AC2: ChatArea shows single generating state with explicit Stop button, keeps input editable, and blocks Enter submit', () => {
    let resolveStream;
    vi.spyOn(api, 'streamChatQuery').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveStream = resolve;
        })
    );

    render(<ChatArea selectedChat={null} user={{ id: 'u1', name: 'Tester' }} onNewSession={vi.fn()} />);

    const input = screen.getByPlaceholderText(/Type your message here/i);
    fireEvent.change(input, { target: { value: 'First question' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    expect(api.streamChatQuery).toHaveBeenCalledTimes(1);
    // Single status indicator + explicit Stop generating button (no duplicate bottom generating text)
    expect(screen.getByTestId('thinking-indicator')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /stop generating/i })).toHaveTextContent('Stop generating');
    expect(screen.queryByText(/Generating response… Stop or wait to send/i)).toBeNull();

    // User can still type a draft while streaming, and Enter does not fire a second request
    fireEvent.change(input, { target: { value: 'Draft next question' } });
    expect(input).toHaveValue('Draft next question');
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
    expect(api.streamChatQuery).toHaveBeenCalledTimes(1);

    resolveStream?.({});
  });

  it('AC4: Previous turn follow-up suggestions collapse immediately once the next question is sent', async () => {
    let callCount = 0;
    let resolveSecond;
    vi.spyOn(api, 'streamChatQuery').mockImplementation((_q, _h, callbacks) => {
      callCount += 1;
      if (callCount === 1) {
        callbacks.onFinal?.({
          data: {
            answer: '中文长回答示例内容。',
            suggested_questions: ['如何部署？', '如何监控？', '第三条不应显示'],
          },
          customHeaders: { 'X-Session-Id': 's-rhythm', 'X-Request-Id': 'r-1' },
        });
        return Promise.resolve({ customHeaders: { 'X-Session-Id': 's-rhythm' } });
      }
      return new Promise((resolve) => {
        resolveSecond = resolve;
      });
    });

    render(<ChatArea selectedChat={null} user={{ id: 'u1', name: 'Tester' }} onNewSession={vi.fn()} />);

    const input = screen.getByPlaceholderText(/Type your message here/i);
    fireEvent.change(input, { target: { value: '第一问' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    const followUp = await screen.findByText('如何部署？');
    expect(screen.getByText('如何监控？')).toBeInTheDocument();
    expect(screen.queryByText('第三条不应显示')).toBeNull();

    // Clicking a suggested follow-up sends it and immediately hides the previous turn's panel
    fireEvent.click(followUp);
    expect(screen.queryByTestId('keep-exploring-panel')).toBeNull();
    expect(screen.getByRole('button', { name: /stop generating/i })).toBeInTheDocument();

    resolveSecond?.({});
  });

  it('AC3: RichMessageContent renders language-badged copyable code block and GFM table', () => {
    const md = [
      'Here is a config:',
      '',
      '```python',
      'print("hello")',
      '```',
      '',
      '| Model | Role |',
      '| --- | --- |',
      '| bge-m3 | embedding |',
    ].join('\n');

    render(<RichMessageContent content={md} isStreaming={false} />);

    expect(screen.getByText('python')).toBeInTheDocument();
    expect(screen.getByText('print("hello")')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /copy/i })).toBeInTheDocument();
    expect(screen.getByText('bge-m3')).toBeInTheDocument();
    expect(screen.getByText('embedding')).toBeInTheDocument();
  });
});
