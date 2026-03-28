/**
 * WinkLookup widget — embeds the <wink-lookup> web component.
 *
 * Provides a search/lookup interface for Wink Travel inventory.
 * Suitable for home pages and search result pages.
 */

import React, { useEffect } from 'react';
import { ensureWinkElementsLoaded } from '../shared/winkLoader.js';
import type { BaseWidgetProps } from '../shared/types.js';

export type WinkLookupProps = BaseWidgetProps;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wink-lookup': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          layout?: string;
          channel?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function WinkLookup({
  channelId,
  layout,
  environment = 'production',
}: WinkLookupProps): React.ReactElement {
  useEffect(() => {
    ensureWinkElementsLoaded(environment);
  }, [environment]);

  if (!channelId || !layout) {
    return (
      <div className="wink-widget wink-widget--placeholder">
        <p>Configure this widget in the Wix editor to display the Wink Travel lookup.</p>
      </div>
    );
  }

  return (
    <div className="wink-widget wink-widget--lookup">
      <wink-lookup channel={channelId} layout={layout} />
    </div>
  );
}
