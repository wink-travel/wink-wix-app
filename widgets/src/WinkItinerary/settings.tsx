/**
 * WinkItinerary widget settings panel.
 */

import React, { useState } from 'react';
import { LayoutPicker } from '../../dashboard/src/components/LayoutPicker.js';
import type { WinkItineraryProps } from './widget.js';

export interface WinkItinerarySettingsProps {
  readonly settings: Partial<WinkItineraryProps>;
  readonly onChange: (updated: Partial<WinkItineraryProps>) => void;
}

export function WinkItinerarySettings({
  settings,
  onChange,
}: WinkItinerarySettingsProps): React.ReactElement {
  const [loadError, setLoadError] = useState<string | undefined>(undefined);

  return (
    <div className="widget-settings">
      <h3 className="widget-settings__title">Wink Itinerary Settings</h3>

      <div className="widget-settings__field">
        <label htmlFor="wink-itinerary-channel-id" className="widget-settings__label">
          Channel ID
        </label>
        <input
          id="wink-itinerary-channel-id"
          type="text"
          className="widget-settings__input"
          value={settings.channelId ?? ''}
          onChange={(e) => onChange({ ...settings, channelId: e.target.value })}
          placeholder="Your Wink Travel channel ID"
        />
      </div>

      <div className="widget-settings__field">
        <label htmlFor="wink-itinerary-id" className="widget-settings__label">
          Itinerary ID (optional)
        </label>
        <input
          id="wink-itinerary-id"
          type="text"
          className="widget-settings__input"
          value={settings.itineraryId ?? ''}
          onChange={(e) =>
            onChange({ ...settings, itineraryId: e.target.value || undefined })
          }
          placeholder="Leave blank to start a new itinerary"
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
