/**
 * WinkCart widget settings panel.
 */

import React, { useState } from 'react';
import { LayoutPicker } from '../../dashboard/src/components/LayoutPicker.js';
import type { WinkCartProps } from './widget.js';

export interface WinkCartSettingsProps {
  readonly settings: Partial<WinkCartProps>;
  readonly onChange: (updated: Partial<WinkCartProps>) => void;
}

export function WinkCartSettings({
  settings,
  onChange,
}: WinkCartSettingsProps): React.ReactElement {
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  return (
    <div className="widget-settings">
      <h3 className="widget-settings__title">Wink Cart Settings</h3>

      <div className="widget-settings__field">
        <label htmlFor="wink-cart-channel-id" className="widget-settings__label">
          Channel ID
        </label>
        <input
          id="wink-cart-channel-id"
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

      <p className="widget-settings__hint">
        The cart session ID is managed automatically via browser storage.
      </p>
    </div>
  );
}
