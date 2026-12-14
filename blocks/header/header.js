// media query that matches the desktop header layout
const isDesktop = window.matchMedia('(width >= 900px)');

/**
 * Fetches the nav fragment as plain HTML.
 * Metadata-independent dual fetch: /content (local aem up) first, then root (DA/EDS).
 * @returns {Promise<Element|null>} wrapper element holding the fragment sections
 */
async function fetchNavFragment() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = await resp.text();
  // resolve relative image paths against the fragment location, not the page
  wrapper.querySelectorAll('img[src]').forEach((img) => {
    img.src = new URL(img.getAttribute('src'), resp.url).href;
  });
  return wrapper;
}

/**
 * Returns the direct text label of a list item (first paragraph or text node).
 * @param {Element} li list item
 * @returns {string}
 */
function getItemLabel(li) {
  const p = li.querySelector(':scope > p');
  if (p) return p.textContent.trim();
  const textNode = [...li.childNodes]
    .find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
  return textNode ? textNode.textContent.trim() : '';
}

/**
 * Closes every open dropdown panel.
 * @param {Element} nav nav element
 */
function closeAllPanels(nav) {
  nav.querySelectorAll('.nav-trigger[aria-expanded="true"]').forEach((trigger) => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.closest('.nav-item').classList.remove('is-open');
  });
}

/**
 * Opens or closes the mobile menu.
 * @param {Element} nav nav element
 * @param {boolean|null} force true = open, false = close, null = toggle
 */
function toggleMenu(nav, force = null) {
  const open = force !== null ? force : nav.getAttribute('aria-expanded') !== 'true';
  nav.setAttribute('aria-expanded', open ? 'true' : 'false');
  const button = nav.querySelector('.nav-hamburger button');
  if (button) {
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  document.body.style.overflowY = open && !isDesktop.matches ? 'hidden' : '';
  if (!open) closeAllPanels(nav);
}

/**
 * Builds a link-column dropdown panel from a nested list.
 * Each column list item = optional label paragraph + list of links.
 * @param {Element} columnsList ul whose items are the panel columns
 * @param {string} id panel id
 * @returns {Element} panel element
 */
function buildPanel(columnsList, id) {
  const panel = document.createElement('div');
  panel.className = 'nav-dropdown-panel';
  panel.id = id;
  const inner = document.createElement('div');
  inner.className = 'nav-panel-inner';

  const columns = [...columnsList.children];
  columns.forEach((colItem) => {
    const col = document.createElement('div');
    col.className = 'nav-panel-col';
    const colInner = document.createElement('div');
    colInner.className = 'nav-panel-col-inner';
    col.append(colInner);
    const label = getItemLabel(colItem);
    if (label) {
      const heading = document.createElement('h5');
      heading.className = 'nav-panel-heading';
      heading.textContent = label;
      colInner.append(heading);
    } else {
      const spacer = document.createElement('div');
      spacer.className = 'nav-panel-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      colInner.append(spacer);
    }
    const links = colItem.querySelector(':scope > ul');
    if (links) {
      links.className = 'nav-panel-links';
      colInner.append(links);
    }
    inner.append(col);
  });

  panel.classList.add(`nav-panel-cols-${columns.length}`);
  panel.append(inner);
  return panel;
}

/**
 * Decorates the primary navigation list (top-level items with dropdown panels).
 * @param {Element} section nav section holding the list
 * @param {Element} nav nav element
 */
function decorateNavSections(section, nav) {
  const list = section.querySelector('ul');
  if (!list) return;
  list.className = 'nav-list';
  [...list.children].forEach((li, i) => {
    li.className = 'nav-item';
    const label = getItemLabel(li);
    const subList = li.querySelector(':scope > ul');
    const directLink = li.querySelector(':scope > a, :scope > p > a');
    if (!subList) {
      if (directLink) directLink.className = 'nav-link';
      return;
    }
    const panelId = `nav-panel-${i}`;
    // anchor toggle (mirrors the source markup); href points at its own panel
    const trigger = document.createElement('a');
    trigger.href = `#${panelId}`;
    trigger.className = 'nav-trigger';
    trigger.textContent = label;
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', panelId);
    const panel = buildPanel(subList, panelId);
    li.replaceChildren(trigger, panel);

    const toggle = (e) => {
      e.preventDefault();
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      closeAllPanels(nav);
      if (!expanded) {
        trigger.setAttribute('aria-expanded', 'true');
        li.classList.add('is-open');
      }
    };
    trigger.addEventListener('click', toggle);
    trigger.addEventListener('keydown', (e) => {
      if (e.code === 'Space') toggle(e);
    });
  });
}

/**
 * Converts a search link (href contains "search") into a search form.
 * The link text becomes the placeholder; the first query param name becomes the input name.
 * @param {Element} link anchor element
 * @returns {Element} form element
 */
function buildSearchForm(link) {
  const url = new URL(link.getAttribute('href'), window.location.href);
  const paramName = [...url.searchParams.keys()][0] || 'q';
  const placeholder = link.textContent.trim();
  const form = document.createElement('form');
  form.className = 'nav-search';
  form.setAttribute('role', 'search');
  form.method = 'get';
  form.action = `${url.origin === window.location.origin ? '' : url.origin}${url.pathname}`;
  const input = document.createElement('input');
  input.type = 'search';
  input.name = paramName;
  input.className = 'nav-search-input';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', `${placeholder} text`);
  input.autocomplete = 'off';
  const icon = document.createElement('span');
  icon.className = 'nav-search-icon';
  icon.setAttribute('aria-hidden', 'true');
  form.append(input, icon);
  return form;
}

/**
 * Decorates the tools section (utility links + search).
 * @param {Element} section tools section
 */
function decorateTools(section) {
  section.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    const container = link.closest('p') || link;
    if (/search/i.test(href)) {
      container.replaceWith(buildSearchForm(link));
    } else {
      link.className = 'nav-tools-link';
      container.classList.add('nav-tools-item');
    }
  });
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNavFragment();
  block.textContent = '';
  if (!fragment) return;

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');
  const sections = [...fragment.children].filter((el) => el.tagName === 'DIV');
  const classes = ['brand', 'tools', 'sections'];
  sections.forEach((section, i) => {
    section.classList.add(`nav-${classes[i] || `extra-${i}`}`);
    nav.append(section);
  });

  const brand = nav.querySelector('.nav-brand');
  if (brand) {
    const logo = brand.querySelector('img');
    if (logo) {
      logo.loading = 'eager';
      logo.setAttribute('fetchpriority', 'high');
    }
  }

  const tools = nav.querySelector('.nav-tools');
  if (tools) decorateTools(tools);

  const navSections = nav.querySelector('.nav-sections');
  if (navSections) decorateNavSections(navSections, nav);

  // hamburger (mobile only)
  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-expanded="false" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.querySelector('button').addEventListener('click', () => toggleMenu(nav));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');

  // Escape closes open panels (desktop) or the mobile menu
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    const openTrigger = nav.querySelector('.nav-trigger[aria-expanded="true"]');
    if (openTrigger) {
      closeAllPanels(nav);
      openTrigger.focus();
    } else if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, false);
      hamburger.querySelector('button').focus();
    }
  });

  // reset state when crossing the desktop/mobile breakpoint
  isDesktop.addEventListener('change', () => {
    closeAllPanels(nav);
    toggleMenu(nav, false);
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
