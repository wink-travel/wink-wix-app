/**
 * WinkContent widget settings panel — shown in the Wix editor sidebar.
 *
 * Lets the site owner configure the layout and content ID for this widget.
 */

import React, { useState } from 'react';
import { LayoutPicker } from '../../dashboard/src/components/LayoutPicker.js';
import type { WinkContentProps } from './widget.js';

export interface WinkContentSettingsProps {
  /** Current widget props */
  readonly settings: Partial<WinkContentProps>;
  /** Called whenever any setting changes */
  readonly onChange: (updated: Partial<WinkContentProps>) => void;
}

export function WinkContentSettings({
  settings,
  onChange,
}: WinkContentSettingsProps): React.ReactElement {
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  return (
    <div className="widget-settings">
      <h3 className="widget-settings__title">Wink Content Settings</h3>

      <div className="widget-settings__field">
        <label htmlFor="wink-content-channel-id" className="widget-settings__label">
          Channel ID
        </label>
        <input
          id="wink-content-channel-id"
          type="text"
          className="widget-settings__input"
          value={settings.channelId ?? ''}
          onChange={(e) => onChange({ ...settings, channelId: e.target.value })}
          placeholder="Your Wink Travel channel ID"
        />
      </div>

      <div className="widget-settings__field">
        <label htmlFor="wink-content-id" className="widget-settings__label">
          Content ID (optional)
        </label>
        <input
          id="wink-content-id"
          type="text"
          className="widget-settings__input"
          value={settings.contentId ?? ''}
          onChange={(e) => onChange({ ...settings, contentId: e.target.value || undefined })}
          placeholder="Leave blank to show all content"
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
