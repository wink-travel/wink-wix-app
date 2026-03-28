/**
 * WinkItinerary widget — embeds the <wink-itinerary> web component.
 *
 * Shows a travel itinerary builder / day-by-day planner.
 * Suitable for travel guide pages and trip planning flows.
 */

import React, { useEffect } from 'react';
import { ensureWinkElementsLoaded } from '../shared/winkLoader.js';
import type { BaseWidgetProps } from '../shared/types.js';

export interface WinkItineraryProps extends BaseWidgetProps {
  /** Pre-load a specific itinerary by ID */
  readonly itineraryId?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wink-itinerary': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          layout?: string;
          channel?: string;
          'itinerary-id'?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function WinkItinerary({
  channelId,
  layout,
  itineraryId,
  environment = 'production',
}: WinkItineraryProps): React.ReactElement {
  useEffect(() => {
    ensureWinkElementsLoaded(environment);
  }, [environment]);

  if (!channelId || !layout) {
    return (
      <div className="wink-widget wink-widget--placeholder">
        <p>Configure this widget in the Wix editor to display the Wink Travel itinerary.</p>
      </div>
    );
  }

  return (
    <div className="wink-widget wink-widget--itinerary">
      <wink-itinerary
        channel={channelId}
        layout={layout}
        {...(itineraryId !== undefined ? { 'itinerary-id': itineraryId } : {})}
      />
    </div>
  );
}
