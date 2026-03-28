/**
 * WinkLookup widget settings panel.
 */

import React, { useState } from 'react';
import { LayoutPicker } from '../../dashboard/src/components/LayoutPicker.js';
import type { WinkLookupProps } from './widget.js';

export interface WinkLookupSettingsProps {
  readonly settings: Partial<WinkLookupProps>;
  readonly onChange: (updated: Partial<WinkLookupProps>) => void;
}

export function WinkLookupSettings({
  settings,
  onChange,
}: WinkLookupSettingsProps): React.ReactElement {
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  return (
    <div className="widget-settings">
      <h3 className="widget-settings__title">Wink Lookup Settings</h3>

      <div className="widget-settings__field">
        <label htmlFor="wink-lookup-channel-id" className="widget-settings__label">
          Channel ID
        </label>
        <input
          id="wink-lookup-channel-id"
          type="text"
          className="widget-settings__input"
          value={settings.channelId ?? ''}
          onChange={(e) => onChange({ ...settings, channelId: e.target.value })}
          placeholder="Your Wink Travel channel ID"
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
