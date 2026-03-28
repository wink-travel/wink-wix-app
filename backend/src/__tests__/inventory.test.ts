import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchLayoutTypes, InventoryError, type LayoutType } from '../inventory.js';

vi.mock('node-fetch', () => ({
  default: vi.fn(),
}));

import fetch from 'node-fetch';
const mockedFetch = vi.mocked(fetch);

const VALID_LAYOUTS: LayoutType[] = [
  { id: 'grid', name: 'Grid', description: 'A grid layout' },
  { id: 'list', name: 'List', description: 'A list layout' },
  { id: 'carousel', name: 'Carousel', description: 'A carousel layout' },
];

function makeMockResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    text: () => Promise.resolve(JSON.stringify(body)),
  } as unknown as ReturnType<typeof fetch>;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('fetchLayoutTypes', () => {
  describe('input validation', () => {
    it('throws InventoryError when bearer token is empty', async () => {
      await expect(fetchLayoutTypes('')).rejects.toThrow(InventoryError);
    });

    it('throws InventoryError when bearer token is whitespace only', async () => {
      await expect(fetchLayoutTypes('   ')).rejects.toThrow(InventoryError);
    });
  });

  describe('successful response', () => {
    it('returns an array of LayoutType on 200', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(200, VALID_LAYOUTS));

      const result = await fetchLayoutTypes('valid-bearer-token');

      expect(result).toHaveLength(3);
      expect(result[0]?.id).toBe('grid');
      expect(result[1]?.name).toBe('List');
      expect(result[2]?.description).toBe('A carousel layout');
    });

    it('sends GET with Authorization header', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(200, VALID_LAYOUTS));

      await fetchLayoutTypes('my-token');

      expect(mockedFetch).toHaveBeenCalledOnce();
      const [, options] = mockedFetch.mock.calls[0]!;
      expect((options as RequestInit).method).toBe('GET');
      const headers = (options as RequestInit).headers as Record<string, string>;
      expect(headers['Authorization']).toBe('Bearer my-token');
    });

    it('returns empty array when API returns empty list', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(200, []));

      const result = await fetchLayoutTypes('valid-token');

      expect(result).toHaveLength(0);
    });
  });

  describe('HTTP error handling', () => {
    it('throws InventoryError on 401 Unauthorized', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(401, { message: 'Unauthorized' }));

      await expect(fetchLayoutTypes('expired-token')).rejects.toThrow(InventoryError);
    });

    it('throws InventoryError on 403 Forbidden', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(403, { message: 'Forbidden' }));

      let thrown: InventoryError | undefined;
      try {
        await fetchLayoutTypes('valid-token');
      } catch (e) {
        thrown = e as InventoryError;
      }

      expect(thrown).toBeInstanceOf(InventoryError);
      expect(thrown?.statusCode).toBe(403);
    });

    it('throws InventoryError on network failure', async () => {
      mockedFetch.mockRejectedValueOnce(new Error('Network timeout'));

      await expect(fetchLayoutTypes('valid-token')).rejects.toThrow(InventoryError);
    });
  });

  describe('response validation', () => {
    it('throws InventoryError when response is not an array', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(200, { layouts: VALID_LAYOUTS }),
      );

      await expect(fetchLayoutTypes('valid-token')).rejects.toThrow(InventoryError);
    });

    it('throws InventoryError when a layout item is missing id', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(200, [{ name: 'Grid', description: 'A grid layout' }]),
      );

      await expect(fetchLayoutTypes('valid-token')).rejects.toThrow(InventoryError);
    });

    it('throws InventoryError when a layout item is missing name', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(200, [{ id: 'grid', description: 'A grid layout' }]),
      );

      await expect(fetchLayoutTypes('valid-token')).rejects.toThrow(InventoryError);
    });

    it('throws InventoryError when response is not JSON', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        text: () => Promise.resolve('not-json-content'),
      } as unknown as ReturnType<typeof fetch>);

      await expect(fetchLayoutTypes('valid-token')).rejects.toThrow(InventoryError);
    });
  });
});
