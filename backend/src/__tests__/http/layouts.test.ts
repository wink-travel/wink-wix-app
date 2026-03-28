import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  handleLayoutsRequest,
  isLayoutsHandlerError,
  type LayoutsHandlerResponse,
} from '../../http/layouts.js';

// Mock both dependencies
vi.mock('../../http/token.js', () => ({
  handleTokenRequest: vi.fn(),
  isTokenHandlerError: vi.fn(),
}));

vi.mock('../../inventory.js', () => ({
  fetchLayoutTypes: vi.fn(),
  InventoryError: class InventoryError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'InventoryError';
    }
  },
}));

import { handleTokenRequest, isTokenHandlerError } from '../../http/token.js';
import { fetchLayoutTypes } from '../../inventory.js';

const mockedHandleTokenRequest = vi.mocked(handleTokenRequest);
const mockedIsTokenHandlerError = vi.mocked(isTokenHandlerError);
const mockedFetchLayoutTypes = vi.mocked(fetchLayoutTypes);

const MOCK_TOKEN_RESULT = {
  accessToken: 'test-access-token',
  expiresIn: 3600,
  tokenType: 'Bearer',
};

const MOCK_LAYOUTS = [
  { id: 'grid', name: 'Grid', description: 'Grid layout' },
  { id: 'list', name: 'List', description: 'List layout' },
];

const mockSecrets = { getSecret: vi.fn() };
const mockKv = { get: vi.fn() };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('handleLayoutsRequest', () => {
  describe('successful flow', () => {
    beforeEach(() => {
      mockedHandleTokenRequest.mockResolvedValue(MOCK_TOKEN_RESULT);
      mockedIsTokenHandlerError.mockReturnValue(false);
      mockedFetchLayoutTypes.mockResolvedValue(MOCK_LAYOUTS);
    });

    it('returns layouts array on success', async () => {
      const result = await handleLayoutsRequest(mockSecrets, mockKv);

      expect(isLayoutsHandlerError(result)).toBe(false);
      if (!isLayoutsHandlerError(result)) {
        expect(result.layouts).toHaveLength(2);
        expect(result.layouts[0]?.id).toBe('grid');
      }
    });

    it('passes access token to fetchLayoutTypes', async () => {
      await handleLayoutsRequest(mockSecrets, mockKv);

      expect(mockedFetchLayoutTypes).toHaveBeenCalledWith('test-access-token');
    });
  });

  describe('token error propagation', () => {
    it('returns error when token request fails', async () => {
      const tokenError = { error: 'Client ID not configured' };
      mockedHandleTokenRequest.mockResolvedValue(tokenError);
      mockedIsTokenHandlerError.mockReturnValue(true);

      const result = await handleLayoutsRequest(mockSecrets, mockKv);

      expect(isLayoutsHandlerError(result)).toBe(true);
      if (isLayoutsHandlerError(result)) {
        expect(result.error).toBe('Client ID not configured');
      }
    });

    it('does not call fetchLayoutTypes when token request fails', async () => {
      mockedHandleTokenRequest.mockResolvedValue({ error: 'Token error' });
      mockedIsTokenHandlerError.mockReturnValue(true);

      await handleLayoutsRequest(mockSecrets, mockKv);

      expect(mockedFetchLayoutTypes).not.toHaveBeenCalled();
    });
  });

  describe('inventory error handling', () => {
    beforeEach(() => {
      mockedHandleTokenRequest.mockResolvedValue(MOCK_TOKEN_RESULT);
      mockedIsTokenHandlerError.mockReturnValue(false);
    });

    it('returns error when fetchLayoutTypes throws', async () => {
      mockedFetchLayoutTypes.mockRejectedValueOnce(new Error('Inventory API down'));

      const result = await handleLayoutsRequest(mockSecrets, mockKv);

      expect(isLayoutsHandlerError(result)).toBe(true);
      if (isLayoutsHandlerError(result)) {
        expect(result.error).toContain('Failed to fetch layout types');
      }
    });
  });

  describe('isLayoutsHandlerError type guard', () => {
    it('returns true for error responses', () => {
      const errResponse: LayoutsHandlerResponse = { error: 'something failed' };
      expect(isLayoutsHandlerError(errResponse)).toBe(true);
    });

    it('returns false for success responses', () => {
      const successResponse: LayoutsHandlerResponse = { layouts: MOCK_LAYOUTS };
      expect(isLayoutsHandlerError(successResponse)).toBe(false);
    });
  });
});
