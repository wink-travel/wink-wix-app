import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  handleTokenRequest,
  isTokenHandlerError,
  type SecretsProvider,
  type KvProvider,
  type TokenHandlerResponse,
} from '../../http/token.js';

// Mock the auth module to decouple handler tests from HTTP layer
vi.mock('../../auth.js', () => ({
  fetchAccessToken: vi.fn(),
  AuthError: class AuthError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'AuthError';
    }
  },
}));

import { fetchAccessToken } from '../../auth.js';
const mockedFetchAccessToken = vi.mocked(fetchAccessToken);

function makeSecrets(secret = 'test-client-secret'): SecretsProvider {
  return {
    getSecret: vi.fn().mockResolvedValue(secret),
  };
}

function makeKv(clientId: string | null = 'test-client-id'): KvProvider {
  return {
    get: vi.fn().mockResolvedValue(clientId),
  };
}

const MOCK_TOKEN_RESPONSE = {
  access_token: 'eyJhbGciOiJSUzI1NiJ9.test-access-token',
  token_type: 'Bearer',
  expires_in: 3600,
  scope: 'inventory.read',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('handleTokenRequest', () => {
  describe('successful flow', () => {
    it('returns accessToken on success', async () => {
      mockedFetchAccessToken.mockResolvedValueOnce(MOCK_TOKEN_RESPONSE);

      const result = await handleTokenRequest(makeSecrets(), makeKv());

      expect(isTokenHandlerError(result)).toBe(false);
      if (!isTokenHandlerError(result)) {
        expect(result.accessToken).toBe(MOCK_TOKEN_RESPONSE.access_token);
        expect(result.expiresIn).toBe(3600);
        expect(result.tokenType).toBe('Bearer');
      }
    });

    it('passes clientId from KV and clientSecret from Secrets to fetchAccessToken', async () => {
      mockedFetchAccessToken.mockResolvedValueOnce(MOCK_TOKEN_RESPONSE);

      await handleTokenRequest(makeSecrets('my-secret'), makeKv('my-id'));

      expect(mockedFetchAccessToken).toHaveBeenCalledWith({
        clientId: 'my-id',
        clientSecret: 'my-secret',
      });
    });
  });

  describe('error handling — missing configuration', () => {
    it('returns error when KV has no clientId', async () => {
      const result = await handleTokenRequest(makeSecrets(), makeKv(null));

      expect(isTokenHandlerError(result)).toBe(true);
      if (isTokenHandlerError(result)) {
        expect(result.error).toContain('Client ID is not configured');
      }
    });

    it('returns error when clientId is empty string', async () => {
      const result = await handleTokenRequest(makeSecrets(), makeKv(''));

      expect(isTokenHandlerError(result)).toBe(true);
    });

    it('returns error when secret is empty string', async () => {
      const result = await handleTokenRequest(makeSecrets(''), makeKv());

      expect(isTokenHandlerError(result)).toBe(true);
      if (isTokenHandlerError(result)) {
        expect(result.error).toContain('Client secret is not configured');
      }
    });
  });

  describe('error handling — provider failures', () => {
    it('returns error when KV provider throws', async () => {
      const failingKv: KvProvider = {
        get: vi.fn().mockRejectedValue(new Error('KV store unavailable')),
      };

      const result = await handleTokenRequest(makeSecrets(), failingKv);

      expect(isTokenHandlerError(result)).toBe(true);
      if (isTokenHandlerError(result)) {
        expect(result.error).toContain('Failed to read client ID');
      }
    });

    it('returns error when Secrets Manager throws', async () => {
      const failingSecrets: SecretsProvider = {
        getSecret: vi.fn().mockRejectedValue(new Error('Secrets Manager unavailable')),
      };

      const result = await handleTokenRequest(failingSecrets, makeKv());

      expect(isTokenHandlerError(result)).toBe(true);
      if (isTokenHandlerError(result)) {
        expect(result.error).toContain('Failed to read client secret');
      }
    });

    it('returns error when fetchAccessToken throws', async () => {
      mockedFetchAccessToken.mockRejectedValueOnce(new Error('Token endpoint down'));

      const result = await handleTokenRequest(makeSecrets(), makeKv());

      expect(isTokenHandlerError(result)).toBe(true);
      if (isTokenHandlerError(result)) {
        expect(result.error).toContain('Token exchange failed');
      }
    });
  });

  describe('isTokenHandlerError type guard', () => {
    it('returns true for error responses', () => {
      const errResponse: TokenHandlerResponse = { error: 'something went wrong' };
      expect(isTokenHandlerError(errResponse)).toBe(true);
    });

    it('returns false for success responses', () => {
      const successResponse: TokenHandlerResponse = {
        accessToken: 'tok',
        expiresIn: 3600,
        tokenType: 'Bearer',
      };
      expect(isTokenHandlerError(successResponse)).toBe(false);
    });
  });
});
