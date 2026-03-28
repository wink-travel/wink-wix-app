/**
 * WinkAccount widget settings panel.
 */

import React, { useState } from 'react';
import { LayoutPicker } from '../../dashboard/src/components/LayoutPicker.js';
import type { WinkAccountProps } from './widget.js';

export interface WinkAccountSettingsProps {
  readonly settings: Partial<WinkAccountProps>;
  readonly onChange: (updated: Partial<WinkAccountProps>) => void;
}

export function WinkAccountSettings({
  settings,
  onChange,
}: WinkAccountSettingsProps): React.ReactElement {
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  return (
    <div className="widget-settings">
      <h3 className="widget-settings__title">Wink Account Settings</h3>

      <div className="widget-settings__field">
        <label htmlFor="wink-account-channel-id" className="widget-settings__label">
          Channel ID
        </label>
        <input
          id="wink-account-channel-id"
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
        The user token is injected automatically from the Wix member session.
      </p>
    </div>
  );
}
