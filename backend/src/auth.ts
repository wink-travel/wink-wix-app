/**
 * OAuth2 client credentials token fetch for Wink Travel IAM.
 *
 * Secrets are NEVER stored here. The caller must supply clientId and
 * clientSecret obtained from Wix Secrets Manager at runtime.
 */

import fetch from 'node-fetch';

const TOKEN_ENDPOINT = 'https://iam.wink.travel/oauth2/token';
const SCOPE = 'inventory.read';
const GRANT_TYPE = 'client_credentials';

export interface TokenResponse {
  readonly access_token: string;
  readonly token_type: string;
  readonly expires_in: number;
  readonly scope: string;
}

export interface TokenRequest {
  readonly clientId: string;
  readonly clientSecret: string;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly responseBody?: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

function validateTokenRequest(request: TokenRequest): void {
  if (!request.clientId || typeof request.clientId !== 'string' || request.clientId.trim() === '') {
    throw new AuthError('clientId must be a non-empty string');
  }
  if (
    !request.clientSecret ||
    typeof request.clientSecret !== 'string' ||
    request.clientSecret.trim() === ''
  ) {
    throw new AuthError('clientSecret must be a non-empty string');
  }
}

/**
 * Fetches an OAuth2 access token using the client_credentials grant.
 *
 * @param request - clientId and clientSecret sourced from Wix Secrets Manager
 * @returns A resolved TokenResponse on success
 * @throws AuthError on HTTP or validation failures
 */
export async function fetchAccessToken(request: TokenRequest): Promise<TokenResponse> {
  validateTokenRequest(request);

  const body = new URLSearchParams({
    grant_type: GRANT_TYPE,
    scope: SCOPE,
    client_id: request.clientId,
    client_secret: request.clientSecret,
  });

  let response: Awaited<ReturnType<typeof fetch>>;

  try {
    response = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body,
    });
  } catch (cause) {
    throw new AuthError(
      `Network error while contacting token endpoint: ${cause instanceof Error ? cause.message : String(cause)}`,
    );
  }

  const rawBody = await response.text();

  if (!response.ok) {
    throw new AuthError(
      `Token endpoint returned ${response.status}: ${response.statusText}`,
      response.status,
      rawBody,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new AuthError('Token endpoint returned non-JSON response', response.status, rawBody);
  }

  assertIsTokenResponse(parsed);
  return parsed;
}

function assertIsTokenResponse(value: unknown): asserts value is TokenResponse {
  if (typeof value !== 'object' || value === null) {
    throw new AuthError('Token response is not an object');
  }

  const obj = value as Record<string, unknown>;

  if (typeof obj['access_token'] !== 'string' || obj['access_token'].trim() === '') {
    throw new AuthError('Token response missing valid access_token');
  }
  if (typeof obj['token_type'] !== 'string') {
    throw new AuthError('Token response missing token_type');
  }
  if (typeof obj['expires_in'] !== 'number') {
    throw new AuthError('Token response missing expires_in');
  }
  if (typeof obj['scope'] !== 'string') {
    throw new AuthError('Token response missing scope');
  }
}
