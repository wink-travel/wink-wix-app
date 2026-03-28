/**
 * Wix backend function: GET /layouts
 *
 * Fetches the list of Wink Travel layout types.  Called by the widget
 * settings panel to populate the layout picker dropdown.
 *
 * The function first obtains a fresh access token via the token handler,
 * then calls the Wink inventory API.
 */

import { fetchLayoutTypes, type LayoutType } from '../inventory.js';
import {
  handleTokenRequest,
  isTokenHandlerError,
  type KvProvider,
  type SecretsProvider,
} from './token.js';

export interface LayoutsHandlerResult {
  readonly layouts: ReadonlyArray<LayoutType>;
}

export interface LayoutsHandlerError {
  readonly error: string;
}

export type LayoutsHandlerResponse = LayoutsHandlerResult | LayoutsHandlerError;

/**
 * Handles the layouts list request.
 *
 * @param secrets - Wix Secrets Manager provider
 * @param kv      - Wix KV store provider
 * @returns LayoutsHandlerResponse — either a result or an error object
 */
export async function handleLayoutsRequest(
  secrets: SecretsProvider,
  kv: KvProvider,
): Promise<LayoutsHandlerResponse> {
  const tokenResponse = await handleTokenRequest(secrets, kv);

  if (isTokenHandlerError(tokenResponse)) {
    return { error: tokenResponse.error };
  }

  let layouts: ReadonlyArray<LayoutType>;
  try {
    layouts = await fetchLayoutTypes(tokenResponse.accessToken);
  } catch (cause) {
    return {
      error: `Failed to fetch layout types: ${cause instanceof Error ? cause.message : String(cause)}`,
    };
  }

  return { layouts };
}

export function isLayoutsHandlerError(
  response: LayoutsHandlerResponse,
): response is LayoutsHandlerError {
  return 'error' in response;
}
