/**
 * App — root component for the Wink Travel Wix Dashboard extension.
 *
 * Wires up the SettingsPanel with real Wix KV and Secrets Manager calls
 * mediated through the backend functions.
 */

import React from 'react';
import { SettingsPanel } from './components/SettingsPanel.js';

/**
 * Thin wrappers around the Wix backend functions.
 * These are resolved at runtime by the Wix Velo module system.
 */
async function saveCredentials(clientId: string, clientSecret: string): Promise<void> {
  // Dynamically import so tree-shaking works in test environments.
  const { handleSaveCredentials } = await import(
    /* @vite-ignore */
    'backend/http/credentials'
  );
  const result = await handleSaveCredentials({ clientId, clientSecret });
  if (result && 'error' in result) {
    throw new Error(result.error as string);
  }
}

async function testCredentials(clientId: string, clientSecret: string): Promise<boolean> {
  const { handleTokenRequest } = await import(
    /* @vite-ignore */
    'backend/http/token'
  );
  const result = await handleTokenRequest({ clientId, clientSecret });
  return !('error' in result);
}

export function App(): React.ReactElement {
  return (
    <div className="wink-app">
      <SettingsPanel
        onSave={saveCredentials}
        onTest={testCredentials}
      />
    </div>
  );
}
