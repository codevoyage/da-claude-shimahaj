import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Full-bleed hero: background image row + text row (H1 overlay).
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const media = document.createElement('div');
  media.className = 'hero-fullbleed-media';
  if (picture) media.append(picture);
  else block.classList.add('no-image');

  const content = document.createElement('div');
  content.className = 'hero-fullbleed-content';
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      [...cell.childNodes].forEach((node) => {
        // drop paragraphs left empty after moving the picture out
        if (node.nodeType === Node.ELEMENT_NODE && !node.textContent.trim() && !node.querySelector('img, picture, a')) return;
        if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) return;
        content.append(node);
      });
    });
  });

  block.replaceChildren(...(picture ? [media] : []), content);

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 600px)', width: '2000' }, { width: '750' }]));
  });
}
