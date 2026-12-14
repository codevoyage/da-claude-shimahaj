/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-fullbleed (base: hero).
 * Source: AEM core teaser `.hero.cmp-teaser--hero .cmp-teaser`
 *   .cmp-teaser__content > h1.cmp-teaser__title
 *   .cmp-teaser__image .cmp-image > img (Scene7 DM)
 * Output rows: [background image] / [H1 heading (+ optional description / CTA)]
 */
export default function parse(element, { document }) {
  const cells = [];

  // Background image row (kept as raw <img>; DM transformer runs afterTransform)
  const img = element.querySelector('.cmp-teaser__image img, .cmp-image img');
  if (img) cells.push([img]);

  // Content row
  const content = [];
  const title = element.querySelector('.cmp-teaser__title');
  if (title) {
    const h1 = document.createElement('h1');
    h1.textContent = title.textContent.trim();
    content.push(h1);
  }
  const description = element.querySelector('.cmp-teaser__description');
  if (description) {
    const paras = description.querySelectorAll('p');
    if (paras.length) content.push(...paras);
    else if (description.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = description.textContent.trim();
      content.push(p);
    }
  }
  element.querySelectorAll('.cmp-teaser__action-link').forEach((link) => {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = link.textContent.trim();
    strong.append(a);
    p.append(strong);
    content.push(p);
  });
  if (content.length) cells.push([content]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-fullbleed', cells });
  element.replaceWith(block);
}
