import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DocumentIndexPanel from '../DocumentIndexPanel';
import * as api from '../../../services/api';

describe('DocumentIndexPanel KB Governance', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('AC1 & AC2: renders Expired/Expiring soon/Fresh/Unassigned/INDEXED/QUARANTINED and invokes menu actions including Delete and error detail', async () => {
    const soon = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    const fresh = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    vi.spyOn(api, 'getDocumentIndexLogs').mockResolvedValue({
      items: [
        {
          id: 'doc-gov-1',
          source: 'compliance_policy.pdf',
          source_type: 'pdf',
          owner: 'alice',
          tier: 1,
          sensitivity: 'restricted',
          certification_expiry: '2020-01-01T00:00:00Z',
          status: 'QUARANTINED',
        },
        {
          id: 'doc-gov-2',
          source: 'api_guide.md',
          source_type: 'text',
          owner: null,
          tier: 2,
          sensitivity: 'internal',
          certification_expiry: soon,
          status: 'INDEXED',
        },
        {
          id: 'doc-gov-3',
          source: 'wiki_overview.md',
          source_type: 'text',
          owner: 'bob',
          tier: 3,
          sensitivity: 'public',
          certification_expiry: fresh,
          status: 'INDEXED',
        },
      ],
      total: 3,
    });

    const recertSpy = vi.spyOn(api, 'recertifyDocument').mockResolvedValue({ ok: true });
    const reindexSpy = vi
      .spyOn(api, 'reindexDocument')
      .mockRejectedValueOnce({ response: { data: { detail: 'Reindex queue full' } } });
    const quarantineSpy = vi.spyOn(api, 'quarantineDocument').mockResolvedValue({ ok: true });
    const deleteSpy = vi.spyOn(api, 'deleteDocumentIndexLog').mockResolvedValue({ success: true });

    render(<DocumentIndexPanel user={{ id: 'admin-1' }} />);

    await waitFor(() => {
      expect(screen.getByText('alice')).toBeTruthy();
      expect(screen.getByText('Unassigned')).toBeTruthy();
      expect(screen.getByText('Tier 1')).toBeTruthy();
      expect(screen.getByText('restricted')).toBeTruthy();
      expect(screen.getByText('Expired')).toBeTruthy();
      expect(screen.getByText('Expiring soon')).toBeTruthy();
      expect(screen.getByText('Fresh')).toBeTruthy();
      expect(screen.getByText('QUARANTINED')).toBeTruthy();
      expect(screen.getAllByText('INDEXED').length).toBe(2);
    });

    const actionButtons = screen.getAllByRole('button', { name: /document actions/i });

    // Quarantine with confirmation dialog
    fireEvent.click(actionButtons[0]);
    fireEvent.click(screen.getByText('Quarantine'));
    fireEvent.click(screen.getByRole('button', { name: /confirm quarantine/i }));
    await waitFor(() => expect(quarantineSpy).toHaveBeenCalledWith('doc-gov-1', 'Quarantined by operator'));

    // Re-certify
    fireEvent.click(actionButtons[0]);
    fireEvent.click(screen.getByText('Re-certify'));
    await waitFor(() => expect(recertSpy).toHaveBeenCalledWith('doc-gov-1'));

    // Re-index error surfaces backend detail
    fireEvent.click(actionButtons[0]);
    fireEvent.click(screen.getByText('Re-index'));
    await waitFor(() => {
      expect(reindexSpy).toHaveBeenCalledWith('doc-gov-1');
      expect(screen.getByText('Reindex queue full')).toBeTruthy();
    });

    // Delete menu item opens confirmation dialog and calls deleteDocumentIndexLog
    fireEvent.click(actionButtons[0]);
    fireEvent.click(screen.getByText('Delete'));
    fireEvent.click(screen.getByRole('button', { name: /^delete$/i }));
    await waitFor(() => expect(deleteSpy).toHaveBeenCalledWith('doc-gov-1'));
  });

  it('AC3: renders loading, empty, and error Alert with Retry action', async () => {
    const logsSpy = vi
      .spyOn(api, 'getDocumentIndexLogs')
      .mockResolvedValueOnce({ items: [], total: 0 })
      .mockRejectedValueOnce(new Error('Backend unreachable'))
      .mockResolvedValueOnce({ items: [], total: 0 });

    render(<DocumentIndexPanel user={{ id: 'admin-1' }} />);
    expect(screen.getByText('Loading Documents...')).toBeTruthy();

    await waitFor(() => {
      expect(logsSpy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('No documents found')).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/source/i), { target: { value: 'missing' } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(logsSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText(/Failed to load documents/i)).toBeTruthy();
    });

    // Click Retry on error Alert
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    await waitFor(() => {
      expect(logsSpy).toHaveBeenCalledTimes(3);
    });
  });
});
