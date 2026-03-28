/**
 * SettingsPanel — Dashboard page where site owners configure their
 * Wink Travel credentials.
 *
 * - Client ID is persisted in Wix KV store (readable by backend functions).
 * - Client Secret is persisted in Wix Secrets Manager (NEVER touches the frontend).
 *
 * The "Test Connection" button calls the token backend function to verify
 * the supplied credentials are valid before saving.
 */

import React, { useCallback, useReducer } from 'react';

export interface SettingsPanelProps {
  /**
   * Save handler called with validated (clientId, clientSecret) pair.
   * The implementation should persist clientId to Wix KV and clientSecret
   * to Wix Secrets Manager.
   */
  readonly onSave: (clientId: string, clientSecret: string) => Promise<void>;
  /**
   * Test handler — should attempt token exchange and return true/false.
   */
  readonly onTest: (clientId: string, clientSecret: string) => Promise<boolean>;
  /** Pre-filled client ID (loaded from Wix KV on mount by the host) */
  readonly initialClientId?: string;
}

interface FormState {
  readonly clientId: string;
  readonly clientSecret: string;
  readonly saving: boolean;
  readonly testing: boolean;
  readonly saveError: string | undefined;
  readonly saveSuccess: boolean;
  readonly testResult: 'idle' | 'success' | 'failure';
}

type FormAction =
  | { type: 'SET_CLIENT_ID'; payload: string }
  | { type: 'SET_CLIENT_SECRET'; payload: string }
  | { type: 'SAVE_START' }
  | { type: 'SAVE_SUCCESS' }
  | { type: 'SAVE_ERROR'; payload: string }
  | { type: 'TEST_START' }
  | { type: 'TEST_SUCCESS' }
  | { type: 'TEST_FAILURE' };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_CLIENT_ID':
      return { ...state, clientId: action.payload, saveSuccess: false, testResult: 'idle' };
    case 'SET_CLIENT_SECRET':
      return { ...state, clientSecret: action.payload, saveSuccess: false, testResult: 'idle' };
    case 'SAVE_START':
      return { ...state, saving: true, saveError: undefined, saveSuccess: false };
    case 'SAVE_SUCCESS':
      return { ...state, saving: false, saveSuccess: true, saveError: undefined };
    case 'SAVE_ERROR':
      return { ...state, saving: false, saveError: action.payload, saveSuccess: false };
    case 'TEST_START':
      return { ...state, testing: true, testResult: 'idle' };
    case 'TEST_SUCCESS':
      return { ...state, testing: false, testResult: 'success' };
    case 'TEST_FAILURE':
      return { ...state, testing: false, testResult: 'failure' };
    default:
      return state;
  }
}

function validateFields(clientId: string, clientSecret: string): string | undefined {
  if (clientId.trim() === '') {
    return 'Client ID is required';
  }
  if (clientSecret.trim() === '') {
    return 'Client Secret is required';
  }
  return undefined;
}

export function SettingsPanel({
  onSave,
  onTest,
  initialClientId = '',
}: SettingsPanelProps): React.ReactElement {
  const [state, dispatch] = useReducer(formReducer, {
    clientId: initialClientId,
    clientSecret: '',
    saving: false,
    testing: false,
    saveError: undefined,
    saveSuccess: false,
    testResult: 'idle',
  });

  const handleSave = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const validationError = validateFields(state.clientId, state.clientSecret);
      if (validationError !== undefined) {
        dispatch({ type: 'SAVE_ERROR', payload: validationError });
        return;
      }

      dispatch({ type: 'SAVE_START' });

      try {
        await onSave(state.clientId.trim(), state.clientSecret.trim());
        dispatch({ type: 'SAVE_SUCCESS' });
      } catch (cause) {
        dispatch({
          type: 'SAVE_ERROR',
          payload: cause instanceof Error ? cause.message : 'Failed to save settings',
        });
      }
    },
    [onSave, state.clientId, state.clientSecret],
  );

  const handleTest = useCallback(async () => {
    const validationError = validateFields(state.clientId, state.clientSecret);
    if (validationError !== undefined) {
      dispatch({ type: 'SAVE_ERROR', payload: validationError });
      return;
    }

    dispatch({ type: 'TEST_START' });

    try {
      const success = await onTest(state.clientId.trim(), state.clientSecret.trim());
      dispatch({ type: success ? 'TEST_SUCCESS' : 'TEST_FAILURE' });
    } catch {
      dispatch({ type: 'TEST_FAILURE' });
    }
  }, [onTest, state.clientId, state.clientSecret]);

  const isFormBusy = state.saving || state.testing;

  return (
    <div className="settings-panel">
      <h1 className="settings-panel__title">Wink Travel — Settings</h1>
      <p className="settings-panel__description">
        Enter your Wink Travel API credentials. You can find these in the{' '}
        <a
          href="https://app.wink.travel/settings/api"
          target="_blank"
          rel="noopener noreferrer"
        >
          Wink Travel dashboard
        </a>
        .
      </p>

      <form className="settings-panel__form" onSubmit={(e) => void handleSave(e)} noValidate>
        <div className="settings-panel__field">
          <label htmlFor="wink-client-id" className="settings-panel__label">
            Client ID
          </label>
          <input
            id="wink-client-id"
            type="text"
            className="settings-panel__input"
            value={state.clientId}
            onChange={(e) => dispatch({ type: 'SET_CLIENT_ID', payload: e.target.value })}
            disabled={isFormBusy}
            placeholder="e.g. abc123def456"
            autoComplete="off"
            aria-required="true"
            aria-describedby={state.saveError !== undefined ? 'settings-error' : undefined}
          />
        </div>

        <div className="settings-panel__field">
          <label htmlFor="wink-client-secret" className="settings-panel__label">
            Client Secret
          </label>
          <input
            id="wink-client-secret"
            type="password"
            className="settings-panel__input"
            value={state.clientSecret}
            onChange={(e) => dispatch({ type: 'SET_CLIENT_SECRET', payload: e.target.value })}
            disabled={isFormBusy}
            placeholder="Your client secret"
            autoComplete="new-password"
            aria-required="true"
            aria-describedby={state.saveError !== undefined ? 'settings-error' : undefined}
          />
          <small className="settings-panel__hint">
            Stored securely in Wix Secrets Manager — never exposed to the browser.
          </small>
        </div>

        {state.saveError !== undefined && (
          <div id="settings-error" className="settings-panel__error" role="alert">
            {state.saveError}
          </div>
        )}

        {state.saveSuccess && (
          <div className="settings-panel__success" role="status">
            Settings saved successfully.
          </div>
        )}

        {state.testResult === 'success' && (
          <div className="settings-panel__success" role="status">
            Connection test passed — credentials are valid.
          </div>
        )}

        {state.testResult === 'failure' && (
          <div className="settings-panel__error" role="alert">
            Connection test failed — please check your credentials.
          </div>
        )}

        <div className="settings-panel__actions">
          <button
            type="button"
            className="settings-panel__btn settings-panel__btn--secondary"
            onClick={() => void handleTest()}
            disabled={isFormBusy}
            aria-busy={state.testing}
          >
            {state.testing ? 'Testing…' : 'Test Connection'}
          </button>

          <button
            type="submit"
            className="settings-panel__btn settings-panel__btn--primary"
            disabled={isFormBusy}
            aria-busy={state.saving}
          >
            {state.saving ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
