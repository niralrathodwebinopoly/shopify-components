# CL-02 — Immersive 3D Category Carousel

A fine-jewellery Collection List component built as a center-focused rotating card carousel. It uses native scroll-snap as its foundation and enhances it with CSS 3D perspective depth — adjacent cards recede, rotate and dim. Swipe, arrow keys, arrow buttons and marker buttons are supported. There is no autoplay.

## Files

- `index.html` — standalone preview containing the reusable component section.
- `style.css` — complete scoped component styles and local font declarations.
- `script.js` — dependency-free 3D scroll engine.
- `assets/` — local demonstration imagery, WebP/JPEG variants, fonts and font licenses.
- `preview.webp` — composer/library preview image.

## Reuse

Copy the component section from `index.html`, the full stylesheet, the script and the complete `assets/` directory into the same relative folder structure. No build step or package installation is required.

```html
<link rel="stylesheet" href="components/collection-list/02-immersive-3d-carousel/style.css">
<!-- paste the clc section here -->
<script src="components/collection-list/02-immersive-3d-carousel/script.js" defer></script>
```

## Category data pattern

Each slide carries its category facts in data attributes:

- `data-name`, `data-note`, `data-href` on the `<li data-clc-slide>`;
- the card itself is a real anchor to the same destination.

The dynamic panel (name, note, counter, CTA) is rendered from these attributes — one source of truth per category.

## Configuration

- `--clc-card-w` card width; `--clc-card-ratio`; `--clc-card-gap`.
- `--clc-perspective` 3D perspective distance; `--clc-depth-rotation` maximum rotation degrees; `--clc-depth-recede` maximum z recession in px — all read by the script live.
- Mobile automatically uses gentler depth values through the same custom properties.
- Color/theming: `--clc-canvas`, `--clc-ink`, `--clc-accent` and companions.
- The carousel never autoplays. Do not add autoplay when integrating.

## Events

- `clc:ready` after enhancement.

Integration hooks only — no commerce behavior.

## Accessibility and fallbacks

- Without JavaScript the component is a horizontal scroll-snap strip of real category links.
- Keyboard: Arrow keys, Home and End move through categories when focus is inside the component; only the active card is in the tab order.
- Arrow buttons and markers are 44 × 44 px minimum with accessible names; markers expose `aria-current`.
- Clicking an off-center card centers it instead of navigating — deliberate orientation before destination.
- Reduced-motion users receive a flat scroll-snap strip with no depth transforms.
- The panel uses `aria-live="polite"` so category changes are announced without stealing focus.

## Production replacement notes

- Replace demonstration category names, descriptions, image assets, collection URLs and copy with real merchant content.
- The shipped static composition is curated around its demonstrated item count. Shopify integration must provide conditional empty, missing-item and extra-item fallback layouts rather than assuming this fixed count.
- Do not invent ratings, reviews, urgency, delivery promises, guarantees or stock claims.
- The component does not implement cart, checkout, wishlist, quick view or Shopify API behavior.
- Category links are ordinary anchors and remain functional when JavaScript is disabled.
- Media was selected as loosely branded demonstration imagery. Visible small marks may remain in some source photography; replace it with merchant-owned photography for production.

## Asset and font provenance

The bundled fonts are distributed under the SIL Open Font License 1.1; license texts are included beside the font files. Demonstration media is locally stored Pexels media, cropped/resized for this prototype. Pexels media may be used commercially under the Pexels license, but these are still replaceable prototype assets: review current license terms, depicted-person rights, trademarks and brand clearance before production reuse. Source pages are recorded below for provenance; attribution is not required by the license.

Fonts: Archivo and Marcellus from Google Fonts font packages, bundled locally as WOFF2 with OFL license texts.

- `cat-rings-*` — [A Close-up Shot of a Gold Ring with Diamonds](https://www.pexels.com/photo/a-close-up-shot-of-a-gold-ring-with-diamonds-8398839/) by The Glorious Studio.
- `cat-necklaces-*` — [Elegant Gold Necklace with Moonstone Pendant](https://www.pexels.com/photo/elegant-gold-necklace-with-moonstone-pendant-34372565/) by Sergei Starostin.
- `cat-earrings-*` — [Elegant Portrait of Woman with Gold Jewelry](https://www.pexels.com/photo/elegant-portrait-of-woman-with-gold-jewelry-34524680/) — see source page for photographer credit.
- `cat-bracelets-*` — [Close-up of Hands Wearing Stylish Gold Bracelets](https://www.pexels.com/photo/close-up-of-hands-wearing-stylish-gold-bracelets-37401951/) by Seljan Salimova.
- `cat-timepieces-*` — [Man Wearing Analog Wristwatch](https://www.pexels.com/photo/man-wearing-analog-wristwatch-25052866/) by HONG SON.
