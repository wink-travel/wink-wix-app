/**
 * WinkSearch widget — embeds the <wink-search> web component.
 *
 * Full-featured travel search UI with filters and result display.
 */

import React, { useEffect } from 'react';
import { ensureWinkElementsLoaded } from '../shared/winkLoader.js';
import type { BaseWidgetProps } from '../shared/types.js';

export interface WinkSearchProps extends BaseWidgetProps {
  /** Comma-separated list of destination IDs to scope the search */
  readonly destinations?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wink-search': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          layout?: string;
          channel?: string;
          destinations?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function WinkSearch({
  channelId,
  layout,
  destinations,
  environment = 'production',
}: WinkSearchProps): React.ReactElement {
  useEffect(() => {
    ensureWinkElementsLoaded(environment);
  }, [environment]);

  if (!channelId || !layout) {
    return (
      <div className="wink-widget wink-widget--placeholder">
        <p>Configure this widget in the Wix editor to display the Wink Travel search.</p>
      </div>
    );
  }

  return (
    <div className="wink-widget wink-widget--search">
      <wink-search
        channel={channelId}
        layout={layout}
        {...(destinations !== undefined ? { destinations } : {})}
      />
    </div>
  );
}
