import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Teaser cards: one row per card (image cell + body cell with heading, text, CTA).
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-teaser-card-image';
      } else {
        div.className = 'cards-teaser-card-body';
      }
    });
    const body = li.querySelector('.cards-teaser-card-body');
    const cta = body && [...body.querySelectorAll('a')].pop();
    if (cta) {
      const ctaContainer = cta.closest('p') || cta.parentElement;
      if (ctaContainer && ctaContainer !== body) ctaContainer.classList.add('cards-teaser-card-cta');
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });

  block.replaceChildren(ul);
}
