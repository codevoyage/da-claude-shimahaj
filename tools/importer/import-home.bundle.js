/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/hero-fullbleed.js
  function parse(element, { document }) {
    const cells = [];
    const img = element.querySelector(".cmp-teaser__image img, .cmp-image img");
    if (img) cells.push([img]);
    const content = [];
    const title = element.querySelector(".cmp-teaser__title");
    if (title) {
      const h1 = document.createElement("h1");
      h1.textContent = title.textContent.trim();
      content.push(h1);
    }
    const description = element.querySelector(".cmp-teaser__description");
    if (description) {
      const paras = description.querySelectorAll("p");
      if (paras.length) content.push(...paras);
      else if (description.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = description.textContent.trim();
        content.push(p);
      }
    }
    element.querySelectorAll(".cmp-teaser__action-link").forEach((link) => {
      const p = document.createElement("p");
      const strong = document.createElement("strong");
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = link.textContent.trim();
      strong.append(a);
      p.append(strong);
      content.push(p);
    });
    if (content.length) cells.push([content]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-fullbleed", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-teaser.js
  function parse2(element, { document }) {
    const cells = [];
    let teasers = [...element.querySelectorAll(".text-image")];
    if (!teasers.length) teasers = [...element.querySelectorAll(".cmp-teaser")];
    teasers.forEach((teaser) => {
      const img = teaser.querySelector(".cmp-teaser__image img, .cmp-image img");
      const imageCell = img ? [img] : "";
      const body = [];
      const title = teaser.querySelector(".cmp-teaser__title");
      if (title) {
        const h2 = document.createElement("h2");
        h2.textContent = title.textContent.trim();
        body.push(h2);
      }
      const description = teaser.querySelector(".cmp-teaser__description");
      if (description) {
        const paras = [...description.querySelectorAll("p")];
        if (paras.length) body.push(...paras);
        else if (description.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = description.textContent.trim();
          body.push(p);
        }
      }
      teaser.querySelectorAll(".cmp-teaser__action-link").forEach((link) => {
        const p = document.createElement("p");
        const strong = document.createElement("strong");
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = link.textContent.trim();
        strong.append(a);
        p.append(strong);
        body.push(p);
      });
      if (!img && !body.length) return;
      cells.push([imageCell, body]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-teaser", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/centerparcs-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        "#onetrust-consent-sdk",
        "#onetrust-banner-sdk",
        "#onetrust-pc-sdk",
        ".onetrust-pc-dark-filter",
        "#ot-fltr-modal",
        "iframe.ot-text-resize",
        // Decorative separator before the footer (would create an empty trailing section)
        ".seperator.uxp-component",
        ".cmp-separator"
      ]);
      element.querySelectorAll(".hero.uxp-component:not(.cmp-teaser--hero)").forEach((el) => {
        if (!el.textContent.trim() && !el.querySelector("img, picture, video")) el.remove();
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "header.experiencefragment",
        "footer.experiencefragment",
        "header",
        "footer",
        "nav",
        ".uxp-search",
        ".cmp-search"
      ]);
      WebImporter.DOMUtils.remove(element, [
        "script",
        "style",
        "noscript",
        "link",
        "iframe",
        "meta"
      ]);
      const trackingAttrs = [
        "data-cmp-data-layer",
        "data-cmp-data-layer-enabled",
        "data-cmp-clickable",
        "data-cmp-is",
        "data-cmp-hook-image",
        "data-analytics",
        "onclick"
      ];
      element.querySelectorAll("*").forEach((el) => {
        trackingAttrs.forEach((attr) => el.removeAttribute(attr));
      });
    }
  }

  // tools/importer/transformers/centerparcs-dm-images.js
  var EMPTY_ALT_SENTINEL = "Image without alt text";
  function detectDynamicMediaUrl(urlStr) {
    if (typeof urlStr !== "string") return false;
    if (!/^(https?:\/\/|\/\/)/i.test(urlStr)) return false;
    let u;
    try {
      u = new URL(urlStr, "https://x/");
    } catch (e) {
      return false;
    }
    if (u.pathname.startsWith("/is/image/")) return "scene7";
    if (/^delivery-p\d+-e\d+\.adobeaemcloud\.com$/.test(u.hostname) && u.pathname.startsWith("/adobe/assets/urn:")) {
      return "dm-openapi";
    }
    return false;
  }
  function isDynamicMediaImageUrl(urlStr) {
    const family = detectDynamicMediaUrl(urlStr);
    if (family !== "dm-openapi") return family === "scene7";
    const { pathname } = new URL(urlStr, "https://x/");
    return /^\/adobe\/assets\/urn:[^/]+\/(original\/)?as\/[^/]+$/.test(pathname) && !/\.(mp4|m4v|mov|webm|m3u8|mpd)$/i.test(pathname);
  }
  function normalizeUrl(src) {
    return src.startsWith("//") ? `https:${src}` : src;
  }
  function isSoleMeaningfulChild(anchor, img) {
    if (anchor.textContent.trim()) return false;
    const media = anchor.querySelectorAll("img, video, svg, iframe");
    return media.length === 1 && media[0] === img;
  }
  function transform2(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    const doc = element.ownerDocument;
    element.querySelectorAll("img").forEach((img) => {
      const rawSrc = img.getAttribute("src") || "";
      if (!isDynamicMediaImageUrl(rawSrc)) return;
      const dmUrl = normalizeUrl(rawSrc);
      const alt = (img.getAttribute("alt") || "").trim();
      const target = img.closest("picture") || img;
      const link = img.closest("a");
      if (link) {
        if (!isSoleMeaningfulChild(link, img)) {
          console.warn(`[centerparcs-dm-images] skipped DM image in mixed-content link: ${dmUrl}`);
          return;
        }
        link.setAttribute("title", dmUrl);
        link.textContent = alt || EMPTY_ALT_SENTINEL;
        return;
      }
      const a = doc.createElement("a");
      a.setAttribute("href", dmUrl);
      if (alt) a.setAttribute("title", alt);
      a.textContent = dmUrl;
      target.replaceWith(a);
    });
  }

  // tools/importer/transformers/centerparcs-sections.js
  var MARKER_ATTR = "data-excat-section-id";
  var FIRST_MARKER_ATTR = "data-excat-first-section";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (let i = 0; i < selectors.length; i += 1) {
      const sel = selectors[i];
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform3(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections;
    if (!sections || sections.length < 2) return;
    const doc = element.ownerDocument;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        if (i > 0) {
          const hr = doc.createElement("hr");
          if (section.style) hr.setAttribute(MARKER_ATTR, section.id);
          el.parentNode.insertBefore(hr, el);
        } else if (section.style) {
          const hr = doc.createElement("hr");
          hr.setAttribute(MARKER_ATTR, section.id);
          hr.setAttribute(FIRST_MARKER_ATTR, "true");
          el.parentNode.insertBefore(hr, el);
        }
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER_ATTR}="${section.id}"]`);
        const metadata = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        let anchor = null;
        if (marker) {
          let next = marker.nextElementSibling;
          while (next && next.tagName !== "HR") {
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

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
    "name": "home",
    "urls": [
      "https://corporate.centerparcs.co.uk/"
    ],
    "representativeUrl": "https://corporate.centerparcs.co.uk/",
    "description": "Corporate homepage: full-bleed hero, centered intro text, two rows of three teaser cards",
    "blocks": [
      {
        "name": "hero-fullbleed",
        "instances": [
          ".hero.cmp-teaser--hero .cmp-teaser"
        ]
      },
      {
        "name": "cards-teaser",
        "instances": [
          ".cmp-container--gutter-large.aem-GridColumn--offset--default--0:not(:has(.cmp-teaser--background-wood))",
          ".cmp-container--gutter-large.aem-GridColumn--offset--default--0:has(.cmp-teaser--background-wood)"
        ]
      }
    ],
    "urlPattern": "/",
    "sections": [
      {
        "id": "rc2",
        "name": "Hero",
        "selector": [
          ".hero.cmp-teaser--hero"
        ],
        "style": null,
        "blocks": [
          "hero-fullbleed"
        ],
        "defaultContent": []
      },
      {
        "id": "rc3",
        "name": "Intro",
        "selector": [
          ".text.uxp-component.aem-GridColumn--default--8.aem-GridColumn--offset--default--2"
        ],
        "style": "centered",
        "blocks": [],
        "defaultContent": [
          ".text.uxp-component.aem-GridColumn--default--8.aem-GridColumn--offset--default--2 > .cmp-text"
        ]
      },
      {
        "id": "rc4",
        "name": "Pillars teasers",
        "selector": [
          ".cmp-container--gutter-large.aem-GridColumn--offset--default--0:not(:has(.cmp-teaser--background-wood))"
        ],
        "style": null,
        "blocks": [
          "cards-teaser"
        ],
        "defaultContent": []
      },
      {
        "id": "rc5",
        "name": "Company teasers",
        "selector": [
          ".cmp-container--gutter-large.aem-GridColumn--offset--default--0:has(.cmp-teaser--background-wood)"
        ],
        "style": null,
        "blocks": [
          "cards-teaser"
        ],
        "defaultContent": []
      }
    ]
  };
  var parsers = {
    "hero-fullbleed": parse,
    "cards-teaser": parse2
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document, params } = payload;
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_home_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_home_exports);
})();
