/**
 * WinkContent widget — embeds the <wink-content-loader> web component.
 *
 * Displays curated travel content from the Wink Travel platform.
 * Suitable for property detail pages, landing pages, and destination guides.
 */

import React, { useEffect } from 'react';
import { ensureWinkElementsLoaded } from '../shared/winkLoader.js';
import type { BaseWidgetProps } from '../shared/types.js';

export interface WinkContentProps extends BaseWidgetProps {
  /** Specific content item ID to display */
  readonly contentId?: string;
}

// Teach TypeScript about the custom element attribute
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wink-content-loader': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          layout?: string;
          id?: string;
          channel?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function WinkContent({
  channelId,
  layout,
  contentId,
  environment = 'production',
}: WinkContentProps): React.ReactElement {
  useEffect(() => {
    ensureWinkElementsLoaded(environment);
  }, [environment]);

  if (!channelId || !layout) {
    return (
      <div className="wink-widget wink-widget--placeholder">
        <p>Configure this widget in the Wix editor to display Wink Travel content.</p>
      </div>
    );
  }

  return (
    <div className="wink-widget wink-widget--content">
      <wink-content-loader
        channel={channelId}
        layout={layout}
        {...(contentId !== undefined ? { id: contentId } : {})}
      />
    </div>
  );
}
