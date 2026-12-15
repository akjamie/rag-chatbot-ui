import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ChatArea from '../ChatArea';
import * as api from '../../services/api';

describe('Structured User Preferences Selector (AC1)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1: renders Style, Language, Format selectors, persists to localStorage, and forwards preferences to streamChatQuery', () => {
    const streamSpy = vi.spyOn(api, 'streamChatQuery').mockResolvedValue({});

    render(<ChatArea selectedChat={null} user={{ id: 'u1', name: 'Tester' }} onNewSession={vi.fn()} />);

    expect(screen.getByTestId('user-preferences-bar')).toBeInTheDocument();

    // Change style -> concise via MUI Select
    fireEvent.mouseDown(screen.getByLabelText('Response style').querySelector('[role="combobox"]') || screen.getByText('Style: Auto'));
    fireEvent.click(screen.getByRole('option', { name: 'Style: Concise' }));

    fireEvent.mouseDown(screen.getByText('Lang: Auto'));
    fireEvent.click(screen.getByRole('option', { name: 'Lang: 中文' }));

    fireEvent.mouseDown(screen.getByText('Format: Auto'));
    fireEvent.click(screen.getByRole('option', { name: 'Format: Table' }));

    const saved = JSON.parse(localStorage.getItem('rag_user_preferences'));
    expect(saved).toEqual({ style: 'concise', language: 'zh-CN', format: 'table' });

    const input = screen.getByPlaceholderText(/Type your message here/i);
    fireEvent.change(input, { target: { value: 'Summarize Qdrant setup' } });
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });

    expect(streamSpy).toHaveBeenCalledTimes(1);
    const optionsArg = streamSpy.mock.calls[0][4];
    expect(optionsArg.preferences).toEqual({ style: 'concise', language: 'zh-CN', format: 'table' });
  });
});
