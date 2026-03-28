/**
 * WinkSearch widget settings panel.
 */

import React, { useState } from 'react';
import { LayoutPicker } from '../../dashboard/src/components/LayoutPicker.js';
import type { WinkSearchProps } from './widget.js';

export interface WinkSearchSettingsProps {
  readonly settings: Partial<WinkSearchProps>;
  readonly onChange: (updated: Partial<WinkSearchProps>) => void;
}

export function WinkSearchSettings({
  settings,
  onChange,
}: WinkSearchSettingsProps): React.ReactElement {
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  return (
    <div className="widget-settings">
      <h3 className="widget-settings__title">Wink Search Settings</h3>

      <div className="widget-settings__field">
        <label htmlFor="wink-search-channel-id" className="widget-settings__label">
          Channel ID
        </label>
        <input
          id="wink-search-channel-id"
          type="text"
          className="widget-settings__input"
          value={settings.channelId ?? ''}
          onChange={(e) => onChange({ ...settings, channelId: e.target.value })}
          placeholder="Your Wink Travel channel ID"
        />
      </div>

      <div className="widget-settings__field">
        <label htmlFor="wink-search-destinations" className="widget-settings__label">
          Destination IDs (optional, comma-separated)
        </label>
        <input
          id="wink-search-destinations"
          type="text"
          className="widget-settings__input"
          value={settings.destinations ?? ''}
          onChange={(e) =>
            onChange({ ...settings, destinations: e.target.value || undefined })
          }
          placeholder="e.g. dest-1,dest-2"
        />
      </div>

      <LayoutPicker
        value={settings.layout ?? ''}
        onChange={(layoutId) => onChange({ ...settings, layout: layoutId })}
        onLoadComplete={setLoadError}
      />

      {loadError !== undefined && (
        <p className="widget-settings__error">Could not load layouts: {loadError}</p>
      )}
    </div>
  );
}
