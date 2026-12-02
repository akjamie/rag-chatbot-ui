import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExecutionPathPill from '../ExecutionPathPill';
import EvidenceDrawer from '../EvidenceDrawer';
import ChatArea from '../ChatArea';
import * as api from '../../services/api';

describe('Clean Citations, ExecutionPathPill, and EvidenceDrawer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('AC1: ExecutionPathPill renders summary and expands node trace on click', () => {
    render(
      <ExecutionPathPill
        traceSummary={{ engine: 'langgraph', nodes: ['retrieve', 'generate', 'postprocess'], doc_count: 2 }}
        confidence={0.91}
      />
    );

    const pill = screen.getByText(/langgraph · 2 sources · 91% confidence/i);
    expect(pill).toBeTruthy();

    fireEvent.click(pill);
    expect(screen.getByText(/retrieve → generate → postprocess/i)).toBeTruthy();
  });

  it('AC2: EvidenceDrawer displays title, heading_path, page_no, snippet, and sensitivity', () => {
    render(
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
        }}
      />
    );

    expect(screen.getByText('rag_architecture.pdf')).toBeTruthy();
    expect(screen.getByText('Chapter 3 > Hybrid Search')).toBeTruthy();
    expect(screen.getByText('Page 14')).toBeTruthy();
    expect(screen.getByText(/BGE-M3 produces dense and sparse vectors/i)).toBeTruthy();
    expect(screen.getByText('internal')).toBeTruthy();
  });

  it('AC3: ChatArea renders structured refusal card and opens EvidenceDrawer on citation click', async () => {
    vi.spyOn(api, 'getChatHistory').mockResolvedValue({
      messages: [
        {
          request_id: 'r-1',
          user_input: 'How does hybrid search work?',
          response: 'It uses dense and sparse vectors [1].',
          citations: [
            {
              marker: 1,
              doc_id: 'd-1',
              title: 'hybrid.pdf',
              heading_path: 'Retrieval',
              page_no: 4,
              snippet: 'Dense + sparse RRF fusion.',
            },
          ],
          suggested_questions: [],
          metadata: {
            trace_summary: { engine: 'langgraph', nodes: ['retrieve', 'generate', 'postprocess'], doc_count: 1 },
            confidence: 0.88,
          },
        },
        {
          request_id: 'r-2',
          user_input: 'What is the secret salary?',
          response: 'Insufficient verified evidence.',
          citations: [],
          suggested_questions: [],
          metadata: {
            refusal: {
              code: 'INSUFFICIENT_EVIDENCE',
              reason: 'Insufficient verified evidence in Tier 1 sources.',
            },
          },
        },
      ],
    });

    render(
      <ChatArea
        selectedChat={{ session_id: 's-1' }}
        onNewSession={vi.fn()}
        user={{ id: 'u-1', name: 'Jamie' }}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INSUFFICIENT_EVIDENCE')).toBeTruthy();
      expect(screen.getByText('Insufficient verified evidence in Tier 1 sources.')).toBeTruthy();
    });

    const citationChip = screen.getByText(/\[1\] hybrid\.pdf · p\.4/i);
    fireEvent.click(citationChip);

    await waitFor(() => {
      expect(screen.getByText('Dense + sparse RRF fusion.')).toBeTruthy();
    });
  });
});
