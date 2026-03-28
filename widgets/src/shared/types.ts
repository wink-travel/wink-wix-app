/**
 * Shared type definitions for all Wink widgets.
 */

export type WinkEnvironment = 'production' | 'staging';

/** Common props shared by every Wink widget */
export interface BaseWidgetProps {
  /** Wink Travel channel / property identifier */
  readonly channelId: string;
  /** Layout type identifier (e.g. "grid", "list", "carousel") */
  readonly layout: string;
  /** Target environment — defaults to 'production' */
  readonly environment?: WinkEnvironment;
}
