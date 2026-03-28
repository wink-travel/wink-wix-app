/**
 * Wix backend function: POST /token
 *
 * Reads the client secret from Wix Secrets Manager and the client ID from
 * Wix KV store, then performs the OAuth2 token exchange.  The raw access
 * token is returned to the caller (dashboard / widget settings panel) so
 * they can in turn call the inventory API or initialise the web component.
 *
 * NOTE: This module is executed exclusively on the Wix serverless runtime.
 * It must NOT be bundled into any client-side code.
 */

import { fetchAccessToken, type TokenResponse } from '../auth.js';

/**
 * Wix Secrets Manager interface — replaced by the real SDK at runtime.
 * Declared here so the module is testable without the full Wix runtime.
 */
export interface SecretsProvider {
  getSecret(name: string): Promise<string>;
}

/**
 * Wix KV store interface — replaced by the real SDK at runtime.
 */
export interface KvProvider {
  get(key: string): Promise<string | null>;
}

export interface TokenHandlerResult {
  readonly accessToken: string;
  readonly expiresIn: number;
  readonly tokenType: string;
}

export interface TokenHandlerError {
  readonly error: string;
}

export type TokenHandlerResponse = TokenHandlerResult | TokenHandlerError;

const SECRET_NAME = 'WINK_CLIENT_SECRET';
const KV_CLIENT_ID_KEY = 'wink_client_id';

/**
 * Handles the token exchange request.
 *
 * @param secrets - Wix Secrets Manager provider
 * @param kv      - Wix KV store provider
 * @returns TokenHandlerResponse — either a result or an error object
 */
export async function handleTokenRequest(
  secrets: SecretsProvider,
  kv: KvProvider,
): Promise<TokenHandlerResponse> {
  let clientId: string | null;
  let clientSecret: string;

  try {
    clientId = await kv.get(KV_CLIENT_ID_KEY);
  } catch (cause) {
    return {
      error: `Failed to read client ID from KV store: ${cause instanceof Error ? cause.message : String(cause)}`,
    };
  }

  if (!clientId || clientId.trim() === '') {
    return { error: 'Client ID is not configured. Please save your settings in the dashboard.' };
  }

  try {
    clientSecret = await secrets.getSecret(SECRET_NAME);
  } catch (cause) {
    return {
      error: `Failed to read client secret from Secrets Manager: ${cause instanceof Error ? cause.message : String(cause)}`,
    };
  }

  if (!clientSecret || clientSecret.trim() === '') {
    return {
      error: 'Client secret is not configured. Please save your settings in the dashboard.',
    };
  }

  let tokenResponse: TokenResponse;
  try {
    tokenResponse = await fetchAccessToken({ clientId, clientSecret });
  } catch (cause) {
    return {
      error: `Token exchange failed: ${cause instanceof Error ? cause.message : String(cause)}`,
    };
  }

  return {
    accessToken: tokenResponse.access_token,
    expiresIn: tokenResponse.expires_in,
    tokenType: tokenResponse.token_type,
  };
}

export function isTokenHandlerError(
  response: TokenHandlerResponse,
): response is TokenHandlerError {
  return 'error' in response;
}
