/* eslint-disable */
/* global WebImporter */

/**
 * Center Parcs Dynamic Media / Scene7 transformer.
 * afterTransform only: rewrites DM <img> elements into anchors that survive
 * markdown/DA import. The scripts.js DM auto-block (v2) turns them back
 * into <picture> elements at render time.
 *  - Unlinked: <a href="DM-URL" title="alt">DM-URL</a> (title omitted when alt empty)
 *  - Linked:   keep navigation href, title = DM-URL, text = alt (or sentinel)
 */
const EMPTY_ALT_SENTINEL = 'Image without alt text';

function detectDynamicMediaUrl(urlStr) {
  if (typeof urlStr !== 'string') return false;
  if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
  let u;
  try { u = new URL(urlStr, 'https://x/'); } catch (e) { return false; }
  if (u.pathname.startsWith('/is/image/')) return 'scene7';
  if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname)
      && u.pathname.startsWith('/adobe/assets/urn:')) {
    return 'dm-openapi';
  }
  return false;
}

function isDynamicMediaImageUrl(urlStr) {
  const family = detectDynamicMediaUrl(urlStr);
  if (family !== 'dm-openapi') return family === 'scene7';
  const { pathname } = new URL(urlStr, 'https://x/');
  return /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(pathname)
    && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(pathname);
}

function normalizeUrl(src) {
  return src.startsWith('//') ? `https:${src}` : src;
}

// The image is the sole meaningful descendant of the anchor
function isSoleMeaningfulChild(anchor, img) {
  if (anchor.textContent.trim()) return false;
  const media = anchor.querySelectorAll('img, video, svg, iframe');
  return media.length === 1 && media[0] === img;
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  const doc = element.ownerDocument;

  element.querySelectorAll('img').forEach((img) => {
    const rawSrc = img.getAttribute('src') || '';
    if (!isDynamicMediaImageUrl(rawSrc)) return;
    const dmUrl = normalizeUrl(rawSrc);
    const alt = (img.getAttribute('alt') || '').trim();
    const target = img.closest('picture') || img;
    const link = img.closest('a');

    if (link) {
      if (!isSoleMeaningfulChild(link, img)) {
        console.warn(`[centerparcs-dm-images] skipped DM image in mixed-content link: ${dmUrl}`);
        return;
      }
      link.setAttribute('title', dmUrl);
      link.textContent = alt || EMPTY_ALT_SENTINEL;
      return;
    }

    const a = doc.createElement('a');
    a.setAttribute('href', dmUrl);
    if (alt) a.setAttribute('title', alt);
    a.textContent = dmUrl;
    target.replaceWith(a);
  });
}
