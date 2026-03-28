import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchAccessToken, AuthError, type TokenResponse } from '../auth.js';

// Mock node-fetch so no real HTTP calls are made
vi.mock('node-fetch', () => ({
  default: vi.fn(),
}));

import fetch from 'node-fetch';
const mockedFetch = vi.mocked(fetch);

const VALID_REQUEST = {
  clientId: 'test-client-id',
  clientSecret: 'test-client-secret',
};

const VALID_TOKEN_RESPONSE: TokenResponse = {
  access_token: 'eyJhbGciOiJSUzI1NiJ9.test',
  token_type: 'Bearer',
  expires_in: 3600,
  scope: 'inventory.read',
};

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

describe('fetchAccessToken', () => {
  describe('input validation', () => {
    it('throws AuthError when clientId is empty', async () => {
      await expect(
        fetchAccessToken({ clientId: '', clientSecret: 'secret' }),
      ).rejects.toThrow(AuthError);
    });

    it('throws AuthError when clientId is whitespace only', async () => {
      await expect(
        fetchAccessToken({ clientId: '   ', clientSecret: 'secret' }),
      ).rejects.toThrow(AuthError);
    });

    it('throws AuthError when clientSecret is empty', async () => {
      await expect(
        fetchAccessToken({ clientId: 'id', clientSecret: '' }),
      ).rejects.toThrow(AuthError);
    });

    it('throws AuthError when clientSecret is whitespace only', async () => {
      await expect(
        fetchAccessToken({ clientId: 'id', clientSecret: '   ' }),
      ).rejects.toThrow(AuthError);
    });
  });

  describe('successful token exchange', () => {
    it('returns a valid TokenResponse on 200', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(200, VALID_TOKEN_RESPONSE));

      const result = await fetchAccessToken(VALID_REQUEST);

      expect(result.access_token).toBe(VALID_TOKEN_RESPONSE.access_token);
      expect(result.token_type).toBe('Bearer');
      expect(result.expires_in).toBe(3600);
      expect(result.scope).toBe('inventory.read');
    });

    it('sends POST with correct Content-Type header', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(200, VALID_TOKEN_RESPONSE));

      await fetchAccessToken(VALID_REQUEST);

      expect(mockedFetch).toHaveBeenCalledOnce();
      const [, options] = mockedFetch.mock.calls[0]!;
      expect((options as RequestInit).method).toBe('POST');
      const headers = (options as RequestInit).headers as Record<string, string>;
      expect(headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    });

    it('includes client_id and grant_type in the request body', async () => {
      mockedFetch.mockResolvedValueOnce(makeMockResponse(200, VALID_TOKEN_RESPONSE));

      await fetchAccessToken(VALID_REQUEST);

      const [, options] = mockedFetch.mock.calls[0]!;
      const bodyParams = new URLSearchParams((options as RequestInit).body as string);
      expect(bodyParams.get('grant_type')).toBe('client_credentials');
      expect(bodyParams.get('client_id')).toBe(VALID_REQUEST.clientId);
      expect(bodyParams.get('scope')).toBe('inventory.read');
    });
  });

  describe('HTTP error handling', () => {
    it('throws AuthError on 401 Unauthorized', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(401, { error: 'unauthorized_client' }),
      );

      await expect(fetchAccessToken(VALID_REQUEST)).rejects.toThrow(AuthError);
    });

    it('includes status code on AuthError', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(400, { error: 'invalid_client' }),
      );

      let thrown: AuthError | undefined;
      try {
        await fetchAccessToken(VALID_REQUEST);
      } catch (e) {
        thrown = e as AuthError;
      }

      expect(thrown).toBeInstanceOf(AuthError);
      expect(thrown?.statusCode).toBe(400);
    });

    it('throws AuthError on network failure', async () => {
      mockedFetch.mockRejectedValueOnce(new Error('ECONNREFUSED'));

      await expect(fetchAccessToken(VALID_REQUEST)).rejects.toThrow(AuthError);
    });
  });

  describe('response validation', () => {
    it('throws AuthError when access_token is missing from response', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(200, { token_type: 'Bearer', expires_in: 3600, scope: 'inventory.read' }),
      );

      await expect(fetchAccessToken(VALID_REQUEST)).rejects.toThrow(AuthError);
    });

    it('throws AuthError when response is not JSON', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        text: () => Promise.resolve('not-json'),
      } as unknown as ReturnType<typeof fetch>);

      await expect(fetchAccessToken(VALID_REQUEST)).rejects.toThrow(AuthError);
    });

    it('throws AuthError when expires_in is a string instead of number', async () => {
      mockedFetch.mockResolvedValueOnce(
        makeMockResponse(200, {
          access_token: 'tok',
          token_type: 'Bearer',
          expires_in: '3600',
          scope: 'inventory.read',
        }),
      );

      await expect(fetchAccessToken(VALID_REQUEST)).rejects.toThrow(AuthError);
    });
  });
});
