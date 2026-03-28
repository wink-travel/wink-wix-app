/**
 * LayoutPicker — reusable dropdown that lists available Wink layout types.
 *
 * Fetches the layout list from the Wix backend function on mount.
 * Communicates loading and error states to the parent via callbacks.
 */

import React, { useCallback, useEffect, useState } from 'react';

export interface LayoutOption {
  readonly id: string;
  readonly name: string;
  readonly description: string;
}

export interface LayoutPickerProps {
  /** Currently selected layout ID */
  readonly value: string;
  /** Called with the new layout ID whenever the user changes the selection */
  readonly onChange: (layoutId: string) => void;
  /** Called when layouts finish loading (error = undefined means success) */
  readonly onLoadComplete?: (error?: string) => void;
  /** Whether the picker is disabled (e.g. while saving settings) */
  readonly disabled?: boolean;
  /** Override the default fetch function — useful for tests */
  readonly fetchLayouts?: () => Promise<ReadonlyArray<LayoutOption>>;
}

const DEFAULT_FETCH_LAYOUTS = async (): Promise<ReadonlyArray<LayoutOption>> => {
  // In the Wix runtime this resolves to the serverless backend function.
  // The import is dynamic so the module can be tree-shaken in test environments.
  const { handleLayoutsRequest } = await import(
    /* @vite-ignore */
    'backend/http/layouts'
  );
  const result = await handleLayoutsRequest();
  if ('error' in result) {
    throw new Error(result.error as string);
  }
  return (result as { layouts: ReadonlyArray<LayoutOption> }).layouts;
};

export function LayoutPicker({
  value,
  onChange,
  onLoadComplete,
  disabled = false,
  fetchLayouts = DEFAULT_FETCH_LAYOUTS,
}: LayoutPickerProps): React.ReactElement {
  const [layouts, setLayouts] = useState<ReadonlyArray<LayoutOption>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const loadLayouts = useCallback(async () => {
    setLoading(true);
    setError(undefined);

    try {
      const data = await fetchLayouts();
      setLayouts(data);
      onLoadComplete?.();
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Failed to load layout options';
      setError(message);
      onLoadComplete?.(message);
    } finally {
      setLoading(false);
    }
  }, [fetchLayouts, onLoadComplete]);

  useEffect(() => {
    void loadLayouts();
  }, [loadLayouts]);

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    onChange(event.target.value);
  };

  if (loading) {
    return (
      <div className="layout-picker layout-picker--loading" role="status" aria-busy="true">
        <span>Loading layout options…</span>
      </div>
    );
  }

  if (error !== undefined) {
    return (
      <div className="layout-picker layout-picker--error" role="alert">
        <span>Failed to load layouts: {error}</span>
        <button type="button" onClick={() => void loadLayouts()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="layout-picker">
      <label htmlFor="wink-layout-picker" className="layout-picker__label">
        Layout
      </label>
      <select
        id="wink-layout-picker"
        className="layout-picker__select"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        aria-label="Select a layout"
      >
        <option value="" disabled>
          — Select a layout —
        </option>
        {layouts.map((layout) => (
          <option key={layout.id} value={layout.id} title={layout.description}>
            {layout.name}
          </option>
        ))}
      </select>
    </div>
  );
}
