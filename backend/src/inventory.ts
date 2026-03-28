/**
 * Wink Travel inventory API client.
 * Fetches layout types used to populate the widget settings dropdown.
 */

import fetch from 'node-fetch';

const LAYOUT_TYPES_ENDPOINT = 'https://api.wink.travel/api/reference/layout-types';

export interface LayoutType {
  readonly id: string;
  readonly name: string;
  readonly description: string;
}

export class InventoryError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly responseBody?: string,
  ) {
    super(message);
    this.name = 'InventoryError';
  }
}

function validateBearerToken(token: string): void {
  if (!token || typeof token !== 'string' || token.trim() === '') {
    throw new InventoryError('Bearer token must be a non-empty string');
  }
}

/**
 * Retrieves the list of available layout types from the Wink Travel API.
 *
 * @param bearerToken - A valid OAuth2 access token
 * @returns An array of LayoutType objects
 * @throws InventoryError on HTTP or validation failures
 */
export async function fetchLayoutTypes(bearerToken: string): Promise<ReadonlyArray<LayoutType>> {
  validateBearerToken(bearerToken);

  let response: Awaited<ReturnType<typeof fetch>>;

  try {
    response = await fetch(LAYOUT_TYPES_ENDPOINT, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        Accept: 'application/json',
      },
    });
  } catch (cause) {
    throw new InventoryError(
      `Network error while contacting inventory API: ${cause instanceof Error ? cause.message : String(cause)}`,
    );
  }

  const rawBody = await response.text();

  if (!response.ok) {
    throw new InventoryError(
      `Inventory API returned ${response.status}: ${response.statusText}`,
      response.status,
      rawBody,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new InventoryError(
      'Inventory API returned non-JSON response',
      response.status,
      rawBody,
    );
  }

  assertIsLayoutTypeArray(parsed);
  return parsed;
}

function assertIsLayoutType(value: unknown, index: number): asserts value is LayoutType {
  if (typeof value !== 'object' || value === null) {
    throw new InventoryError(`Layout type at index ${index} is not an object`);
  }

  const obj = value as Record<string, unknown>;

  if (typeof obj['id'] !== 'string' || obj['id'].trim() === '') {
    throw new InventoryError(`Layout type at index ${index} missing valid id`);
  }
  if (typeof obj['name'] !== 'string' || obj['name'].trim() === '') {
    throw new InventoryError(`Layout type at index ${index} missing valid name`);
  }
  if (typeof obj['description'] !== 'string') {
    throw new InventoryError(`Layout type at index ${index} missing description`);
  }
}

function assertIsLayoutTypeArray(
  value: unknown,
): asserts value is ReadonlyArray<LayoutType> {
  if (!Array.isArray(value)) {
    throw new InventoryError('Inventory API response is not an array');
  }

  for (let i = 0; i < value.length; i++) {
    assertIsLayoutType(value[i], i);
  }
}
