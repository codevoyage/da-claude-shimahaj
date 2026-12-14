/* eslint-disable */
/* global WebImporter */

/**
 * Center Parcs corporate cleanup transformer.
 * Removes non-authorable chrome (global header/footer experience fragments,
 * OneTrust cookie consent, search, scripts/styles, tracking attributes).
 * Header and footer are migrated separately.
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Cookie consent (OneTrust) overlays/banners can interfere with block matching
    WebImporter.DOMUtils.remove(element, [
      '#onetrust-consent-sdk',
      '#onetrust-banner-sdk',
      '#onetrust-pc-sdk',
      '.onetrust-pc-dark-filter',
      '#ot-fltr-modal',
      'iframe.ot-text-resize',
      // Decorative separator before the footer (would create an empty trailing section)
      '.seperator.uxp-component',
      '.cmp-separator',
    ]);

    // Empty hero placeholder that precedes the real hero teaser
    element.querySelectorAll('.hero.uxp-component:not(.cmp-teaser--hero)').forEach((el) => {
      if (!el.textContent.trim() && !el.querySelector('img, picture, video')) el.remove();
    });
  }

  if (hookName === 'afterTransform') {
    // Global header / footer experience fragments (migrated separately)
    WebImporter.DOMUtils.remove(element, [
      'header.experiencefragment',
      'footer.experiencefragment',
      'header',
      'footer',
      'nav',
      '.uxp-search',
      '.cmp-search',
    ]);

    // Non-content elements
    WebImporter.DOMUtils.remove(element, [
      'script',
      'style',
      'noscript',
      'link',
      'iframe',
      'meta',
    ]);

    // Tracking / data-layer attributes
    const trackingAttrs = [
      'data-cmp-data-layer',
      'data-cmp-data-layer-enabled',
      'data-cmp-clickable',
      'data-cmp-is',
      'data-cmp-hook-image',
      'data-analytics',
      'onclick',
    ];
    element.querySelectorAll('*').forEach((el) => {
      trackingAttrs.forEach((attr) => el.removeAttribute(attr));
    });
  }
}
