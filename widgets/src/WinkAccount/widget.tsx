/**
 * WinkAccount widget — embeds the <wink-account> web component.
 *
 * Displays account management UI (bookings, profile, preferences).
 * Should be placed on password-protected account pages.
 */

import React, { useEffect } from 'react';
import { ensureWinkElementsLoaded } from '../shared/winkLoader.js';
import type { BaseWidgetProps } from '../shared/types.js';

export interface WinkAccountProps extends BaseWidgetProps {
  /** Authenticated user token — provided at runtime by the Wix member session */
  readonly userToken?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wink-account': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          layout?: string;
          channel?: string;
          'user-token'?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function WinkAccount({
  channelId,
  layout,
  userToken,
  environment = 'production',
}: WinkAccountProps): React.ReactElement {
  useEffect(() => {
    ensureWinkElementsLoaded(environment);
  }, [environment]);

  if (!channelId || !layout) {
    return (
      <div className="wink-widget wink-widget--placeholder">
        <p>Configure this widget in the Wix editor to display the Wink Travel account panel.</p>
      </div>
    );
  }

  return (
    <div className="wink-widget wink-widget--account">
      <wink-account
        channel={channelId}
        layout={layout}
        {...(userToken !== undefined ? { 'user-token': userToken } : {})}
      />
    </div>
  );
}
