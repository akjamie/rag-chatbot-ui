import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockPost = vi.fn().mockResolvedValue({ data: { status: 'ok' } });

vi.mock('axios', () => ({
  default: {
    create: () => ({
      post: mockPost,
      get: vi.fn(),
      delete: vi.fn(),
      patch: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    }),
  },
}));

describe('Governance API helpers (R1-#1, R1-#2)', () => {
  beforeEach(() => {
    mockPost.mockClear();
    localStorage.clear();
  });

  it('calls recertifyDocument, reindexDocument, and quarantineDocument with encoded IDs and no null user.id crash', async () => {
    const { recertifyDocument, reindexDocument, quarantineDocument } = await import('../api');

    await recertifyDocument('doc/1', { owner: 'alice' });
    expect(mockPost).toHaveBeenCalledWith('/api/documents/doc%2F1/recertify', { owner: 'alice' });

    await reindexDocument('doc/2');
    expect(mockPost).toHaveBeenCalledWith('/api/documents/doc%2F2/reindex', {});

    await quarantineDocument('doc/3', 'PII detected');
    expect(mockPost).toHaveBeenCalledWith('/api/documents/doc%2F3/quarantine', { reason: 'PII detected' });
  });
});
