/**
 * WinkCart widget — embeds the <wink-cart> web component.
 *
 * Displays the travel booking cart and checkout flow.
 * Place on a dedicated cart / checkout page.
 */

import React, { useEffect } from 'react';
import { ensureWinkElementsLoaded } from '../shared/winkLoader.js';
import type { BaseWidgetProps } from '../shared/types.js';

export interface WinkCartProps extends BaseWidgetProps {
  /** Optional pre-loaded cart session ID */
  readonly cartId?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wink-cart': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          layout?: string;
          channel?: string;
          'cart-id'?: string;
        },
        HTMLElement
      >;
    }
  }
}

export function WinkCart({
  channelId,
  layout,
  cartId,
  environment = 'production',
}: WinkCartProps): React.ReactElement {
  useEffect(() => {
    ensureWinkElementsLoaded(environment);
  }, [environment]);

  if (!channelId || !layout) {
    return (
      <div className="wink-widget wink-widget--placeholder">
        <p>Configure this widget in the Wix editor to display the Wink Travel cart.</p>
      </div>
    );
  }

  return (
    <div className="wink-widget wink-widget--cart">
      <wink-cart
        channel={channelId}
        layout={layout}
        {...(cartId !== undefined ? { 'cart-id': cartId } : {})}
      />
    </div>
  );
}
