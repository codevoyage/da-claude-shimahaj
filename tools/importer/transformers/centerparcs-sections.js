/* eslint-disable */
/* global WebImporter */

/**
 * Center Parcs corporate sections transformer.
 * beforeTransform: insert <hr> section breaks (and markers for styled sections)
 * while the original section elements still exist.
 * afterTransform: insert Section Metadata blocks for styled sections.
 */
const MARKER_ATTR = 'data-excat-section-id';
const FIRST_MARKER_ATTR = 'data-excat-first-section';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (let i = 0; i < selectors.length; i += 1) {
    const sel = selectors[i];
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector in this environment - try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const sections = payload && payload.template && payload.template.sections;
  if (!sections || sections.length < 2) return;
  const doc = element.ownerDocument;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (!el || !el.parentNode) continue;
      if (i > 0) {
        const hr = doc.createElement('hr');
        if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
        el.parentNode.insertBefore(hr, el);
      } else if (section.style) {
        // Styled first section: temporary marker, removed in afterTransform
        const hr = doc.createElement('hr');
        hr.setAttribute(MARKER_ATTR, section.id);
        hr.setAttribute(FIRST_MARKER_ATTR, 'true');
        el.parentNode.insertBefore(hr, el);
      }
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = element.querySelector(`hr[${MARKER_ATTR}="${section.id}"]`);
      const metadata = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });

      // Section content ends at the next <hr> after the marker (or end of parent)
      let anchor = null;
      if (marker) {
        let next = marker.nextElementSibling;
        while (next && next.tagName !== 'HR') {
          anchor = next;
          next = next.nextElementSibling;
        }
        if (anchor) {
          anchor.after(metadata);
        } else {
          marker.after(metadata);
        }
        if (marker.hasAttribute(FIRST_MARKER_ATTR)) {
          marker.remove();
        } else {
          marker.removeAttribute(MARKER_ATTR);
        }
      } else {
        const el = findSectionElement(element, section);
        if (el) el.after(metadata);
      }
    }
  }
}
