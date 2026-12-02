import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DocumentIndexPanel from '../DocumentIndexPanel';
import * as api from '../../../services/api';

describe('DocumentIndexPanel KB Governance', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('AC1 & AC2: renders governance columns, Expired/QUARANTINED chips, and invokes row menu actions', async () => {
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
      ],
      total: 1,
    });
    const recertSpy = vi.spyOn(api, 'recertifyDocument').mockResolvedValue({ ok: true });
    const reindexSpy = vi.spyOn(api, 'reindexDocument').mockResolvedValue({ ok: true });
    const quarantineSpy = vi.spyOn(api, 'quarantineDocument').mockResolvedValue({ ok: true });

    render(<DocumentIndexPanel user={{ id: 'admin-1' }} />);

    // Trigger search with a filter
    fireEvent.change(screen.getByLabelText(/source/i), { target: { value: 'compliance' } });
    fireEvent.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(screen.getByText('alice')).toBeTruthy();
      expect(screen.getByText('Tier 1')).toBeTruthy();
      expect(screen.getByText('restricted')).toBeTruthy();
      expect(screen.getByText('Expired')).toBeTruthy();
      expect(screen.getByText('QUARANTINED')).toBeTruthy();
    });

    // Open ... menu and trigger Quarantine
    fireEvent.click(screen.getByRole('button', { name: /document actions/i }));
    fireEvent.click(screen.getByText('Quarantine'));
    await waitFor(() => expect(quarantineSpy).toHaveBeenCalledWith('doc-gov-1', 'Quarantined by operator'));

    // Re-certify
    fireEvent.click(screen.getByRole('button', { name: /document actions/i }));
    fireEvent.click(screen.getByText('Re-certify'));
    await waitFor(() => expect(recertSpy).toHaveBeenCalledWith('doc-gov-1'));

    // Re-index
    fireEvent.click(screen.getByRole('button', { name: /document actions/i }));
    fireEvent.click(screen.getByText('Re-index'));
    await waitFor(() => expect(reindexSpy).toHaveBeenCalledWith('doc-gov-1'));
  });

  it('AC3: renders loading, empty, and error states cleanly', async () => {
    const logsSpy = vi
      .spyOn(api, 'getDocumentIndexLogs')
      .mockResolvedValueOnce({ items: [], total: 0 })
      .mockRejectedValueOnce(new Error('Backend unreachable'));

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
  });
});
