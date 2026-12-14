/**
 * Fetches the footer fragment. Metadata-independent dual fetch:
 * /content/footer.plain.html (local aem up) first, then /footer.plain.html (DA/EDS).
 * @returns {Promise<Element|null>} wrapper element holding the fragment markup
 */
async function fetchFooterFragment() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body;
}

/**
 * Groups a flat run of heading + list pairs into column elements.
 * Every heading starts a new column; following siblings join it until the next heading.
 * @param {Element} section flat fragment section
 * @returns {HTMLElement[]} column elements
 */
function buildColumns(section) {
  const columns = [];
  let current = null;
  [...section.children].forEach((child) => {
    if (/^H[1-6]$/.test(child.tagName) || !current) {
      current = document.createElement('div');
      current.className = 'footer-column';
      columns.push(current);
    }
    if (/^H[1-6]$/.test(child.tagName)) child.classList.add('footer-column-title');
    if (child.tagName === 'UL') child.classList.add('footer-column-links');
    current.append(child);
  });
  return columns;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooterFragment();
  block.textContent = '';
  if (!fragment) return;

  [...fragment.children].forEach((section) => {
    if (section.tagName !== 'DIV') return;
    const wrapper = document.createElement('div');
    wrapper.className = 'footer-section';
    if (section.querySelector('ul a')) {
      wrapper.classList.add('footer-links');
      wrapper.append(...buildColumns(section));
    } else {
      wrapper.append(...section.childNodes);
    }
    block.append(wrapper);
  });
}
