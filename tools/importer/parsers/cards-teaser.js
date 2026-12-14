/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-teaser (base: cards).
 * Source: AEM layout container `.cmp-container--gutter-large...` holding
 *   N x `.text-image` teasers, each:
 *     .cmp-teaser__content > h2.cmp-teaser__title
 *                          > .cmp-teaser__description > p
 *                          > .cmp-teaser__action-container > a.cmp-teaser__action-link
 *     .cmp-teaser__image .cmp-image > img (Scene7 DM)
 * Output: one row per teaser -> [image] | [H2 title, description, CTA button]
 */
export default function parse(element, { document }) {
  const cells = [];

  // Repeating unit: each .text-image teaser (fall back to .cmp-teaser)
  let teasers = [...element.querySelectorAll('.text-image')];
  if (!teasers.length) teasers = [...element.querySelectorAll('.cmp-teaser')];

  teasers.forEach((teaser) => {
    // Image cell: raw <img>, never wrapped in a link (DM transformer runs afterTransform)
    const img = teaser.querySelector('.cmp-teaser__image img, .cmp-image img');
    const imageCell = img ? [img] : '';

    // Body cell
    const body = [];
    const title = teaser.querySelector('.cmp-teaser__title');
    if (title) {
      const h2 = document.createElement('h2');
      h2.textContent = title.textContent.trim();
      body.push(h2);
    }

    const description = teaser.querySelector('.cmp-teaser__description');
    if (description) {
      const paras = [...description.querySelectorAll('p')];
      if (paras.length) body.push(...paras);
      else if (description.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = description.textContent.trim();
        body.push(p);
      }
    }

    teaser.querySelectorAll('.cmp-teaser__action-link').forEach((link) => {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = link.textContent.trim();
      strong.append(a);
      p.append(strong);
      body.push(p);
    });

    if (!img && !body.length) return;
    cells.push([imageCell, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-teaser', cells });
  element.replaceWith(block);
}
