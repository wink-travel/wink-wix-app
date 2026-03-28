/**
 * Shared utilities for loading the Wink Elements CDN assets.
 *
 * Each widget calls ensureWinkElementsLoaded() on mount to inject the
 * script and stylesheet into the page exactly once.
 */

const CDN_PRODUCTION = 'https://elements.wink.travel';
const CDN_STAGING = 'https://staging-elements.wink.travel';

export type WinkEnvironment = 'production' | 'staging';

function getCdnBase(env: WinkEnvironment): string {
  return env === 'staging' ? CDN_STAGING : CDN_PRODUCTION;
}

let elementsLoaded = false;

/**
 * Injects the Wink Elements script and stylesheet into the document
 * exactly once per page load.
 *
 * @param env - 'production' (default) or 'staging'
 */
export function ensureWinkElementsLoaded(env: WinkEnvironment = 'production'): void {
  if (elementsLoaded) {
    return;
  }

  const cdnBase = getCdnBase(env);

  // Inject stylesheet
  if (!document.querySelector(`link[href="${cdnBase}/styles.css"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `${cdnBase}/styles.css`;
    document.head.appendChild(link);
  }

  // Inject script (deferred)
  if (!document.querySelector(`script[src="${cdnBase}/elements.js"]`)) {
    const script = document.createElement('script');
    script.src = `${cdnBase}/elements.js`;
    script.defer = true;
    document.head.appendChild(script);
  }

  elementsLoaded = true;
}

/** Reset the loaded flag — for use in tests only */
export function _resetLoadedFlag(): void {
  elementsLoaded = false;
}
